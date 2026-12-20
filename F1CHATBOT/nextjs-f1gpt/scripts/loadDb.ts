import { DataAPIClient, Collection, CollectionDescriptor } from "@datastax/astra-db-ts"
import axios from "axios"
import * as cheerio from "cheerio"
import "dotenv/config"
import fs from "fs/promises"
import path from "path"

const { ASTRA_DB_KEYSPACE, ASTRA_DB_COLLECTION, ASTRA_DB_API_ENDPOINT, ASTRA_DB_APPLICATION_TOKEN, OLLAMA_API_URL, OLLAMA_MODEL } = process.env

// Validate environment variables
if (!ASTRA_DB_APPLICATION_TOKEN || !ASTRA_DB_API_ENDPOINT) {
  console.error("❌ Missing required environment variables!")
  console.error("Required: ASTRA_DB_APPLICATION_TOKEN, ASTRA_DB_API_ENDPOINT")
  process.exit(1)
}

// Set default Ollama configuration
const ollamaUrl = OLLAMA_API_URL || "http://localhost:11434"
const ollamaModel = OLLAMA_MODEL || "llama2"

console.log("🔍 Using Ollama at:", ollamaUrl)
console.log("🔍 Using model:", ollamaModel)

// Function to get embeddings from Ollama
const getOllamaEmbedding = async (text: string): Promise<number[] | null> => {
  try {
    const response = await axios.post(
      `${ollamaUrl}/api/embeddings`,
      {
        model: ollamaModel,
        prompt: text,
      },
      { timeout: 30000 }
    )
    
    if (response.data && response.data.embedding) {
      return response.data.embedding as number[]
    }
    return null
  } catch (error) {
    console.error("❌ Error getting embedding from Ollama:", error instanceof Error ? error.message : error)
    return null
  }
}

type SimilarityMetric = "dot_product" | "cosine" | "euclidean"

// F1 URLs to scrape
const f1URLs = [
  'https://en.wikipedia.org/wiki/Formula_One',
  'https://www.skysports.com/f1',
  'https://www.bbc.com/sport/formula1',   
]

const client = new DataAPIClient(ASTRA_DB_APPLICATION_TOKEN)
const db = client.db(ASTRA_DB_API_ENDPOINT)

// Function to scrape and extract text from a URL
const scrapePage = async (url: string): Promise<string> => {
  try {
    console.log(`  ⏳ Fetching: ${url}`)
    
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 30000
    })

    const $ = cheerio.load(data)
    
    // Remove script and style tags
    $('script').remove()
    $('style').remove()
    
    // Extract text from body
    let text = $('body').text()
    
    // Clean up whitespace
    text = text
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, 5000) // Limit to first 5000 chars per page
    
    console.log(`  ✓ Scraped ${text.length} characters from ${url}`)
    return text
  } catch (error) {
    console.error(`  ✗ Error scraping ${url}:`, error instanceof Error ? error.message : error)
    return ""
  }
}

// Function to split text into chunks
const splitIntoChunks = (text: string, chunkSize: number = 1024, overlap: number = 200): string[] => {
  const chunks: string[] = []
  
  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    const chunk = text.substring(i, i + chunkSize)
    if (chunk.trim().length > 100) { // Only add non-empty chunks
      chunks.push(chunk.trim())
    }
  }
  
  return chunks
}

// Append chunk to local JSON corpus file
const CORPUS_PATH = path.join(process.cwd(), "data", "f1_chunks.json")

interface ChunkEntry {
  content: string;
  source: string;
  chunkIndex: number;
  timestamp: string;
  embedding?: number[];
  length?: number;
}

const appendChunkToFile = async (entry: ChunkEntry) => {
  try {
    // Ensure data directory exists
    const dir = path.dirname(CORPUS_PATH)
    await fs.mkdir(dir, { recursive: true })

    // Read existing file if present
    let arr: ChunkEntry[] = []
    try {
      const raw = await fs.readFile(CORPUS_PATH, "utf8")
      arr = JSON.parse(raw || "[]")
      if (!Array.isArray(arr)) arr = []
    } catch (e) {
      arr = []
    }

    arr.push(entry)
    await fs.writeFile(CORPUS_PATH, JSON.stringify(arr, null, 2), "utf8")
  } catch (err) {
    console.error("✗ Failed to persist chunk locally:", err instanceof Error ? err.message : err)
  }
}

const createCollection = async (): Promise<Collection> => {
  try {
    // First, check if collection exists
    const collections = await db.listCollections()
    const collectionName = ASTRA_DB_COLLECTION || "f1gpt"
    
    const exists = collections.find((c: CollectionDescriptor) => c.name === collectionName)
    
    if (!exists) {
      console.log(`📋 Creating collection "${collectionName}" with vector support...`)
      // Create collection with vector index
      await db.createCollection(collectionName, {
        vector: {
          dimension: 768, // nomic-embed-text uses 768 dimensions
          metric: "cosine"
        }
      })
      console.log("✓ Collection created successfully with vector support")
    } else {
      console.log(`✓ Collection "${collectionName}" already exists`)
    }
    
    const collection = await db.collection(collectionName)
    return collection
  } catch (error) {
    console.error("✗ Error creating collection:", error)
    throw error
  }
}

const loadAndEmbedData = async () => {
  try {
    console.log("📦 Starting F1 data scraping and embedding process...\n")

    const collection = await createCollection()
    
    let totalChunks = 0
    let successCount = 0
    let errorCount = 0

    // Scrape all URLs
    for (const url of f1URLs) {
      console.log(`\n🔗 Processing: ${url}`)
      
      try {
        // Scrape the page
        const pageContent = await scrapePage(url)
        
        if (!pageContent) {
          console.log(`  ⚠️  No content extracted from ${url}`)
          continue
        }

        // Split into chunks
        const chunks = splitIntoChunks(pageContent)
        totalChunks += chunks.length
        console.log(`  📝 Created ${chunks.length} chunks`)

        // Embed and store each chunk
        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          
          try {
            console.log(`    ⏳ Embedding chunk ${i + 1}/${chunks.length}...`)
            
            const vector = await getOllamaEmbedding(chunk)

            if (vector) {
              // Insert with embedding vector (DB failures won't stop local persistence)
              try {
                await collection.insertOne({
                  $vector: vector,
                  text: chunk,
                  source: url,
                  chunkIndex: i,
                  timestamp: new Date().toISOString()
                })
                console.log(`    ✓ Chunk ${i + 1} embedded and stored (DB) - vector length: ${vector.length}`)
                successCount++
              } catch (dbErr) {
                console.warn(`    ⚠️ DB insert failed for chunk ${i + 1}:`, dbErr instanceof Error ? dbErr.message : dbErr)
              }

              // Persist to local corpus regardless of DB result
              await appendChunkToFile({
                content: chunk,
                source: url,
                chunkIndex: i,
                timestamp: new Date().toISOString(),
                embedding: vector
              })
            } else {
              // Fall back to storing the chunk without an embedding
              console.log(`    ⚠️ No embedding available for chunk ${i + 1}; storing without vector`)
              try {
                await collection.insertOne({
                  content: chunk,
                  source: url,
                  chunkIndex: i,
                  timestamp: new Date().toISOString(),
                  length: chunk.length
                })
                console.log(`    ✓ Chunk ${i + 1} stored (DB)`)
              } catch (dbErr) {
                console.warn(`    ⚠️ DB insert failed for chunk ${i + 1}:`, dbErr instanceof Error ? dbErr.message : dbErr)
              }

              // Persist to local corpus regardless of DB result
              await appendChunkToFile({
                content: chunk,
                source: url,
                chunkIndex: i,
                timestamp: new Date().toISOString(),
                length: chunk.length
              })
              errorCount++
            }
          } catch (err) {
            console.error(`    ✗ Error embedding chunk ${i + 1}:`, err instanceof Error ? err.message : err)
            errorCount++
          }
        }
      } catch (err) {
        console.error(`  ✗ Error processing ${url}:`, err instanceof Error ? err.message : err)
      }
    }

    console.log(`\n✅ Data loading complete!`)
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
    console.log(`   Total chunks created: ${totalChunks}`)
    console.log(`   Successfully processed: ${successCount} chunks`)
    if (errorCount > 0) {
      console.log(`   Failed: ${errorCount} chunks`)
    }
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
  } catch (error) {
    console.error("❌ Fatal error during data loading:", error)
    process.exit(1)
  }
}

// Main execution
;(async () => {
  try {
    await loadAndEmbedData()
  } catch (error) {
    console.error("❌ Script failed:", error)
    process.exit(1)
  }
})()



