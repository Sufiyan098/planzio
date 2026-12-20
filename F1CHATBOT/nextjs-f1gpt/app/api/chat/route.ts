import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import axios from 'axios'
import 'dotenv/config'

interface TfIdfResult {
  vectors: Record<number, Record<string, number>>
  idf: Record<string, number>
  vocab: Set<string>
}

interface CorpusDocument {
  content?: string
  text?: string
  source?: string
  chunkIndex?: number
}

interface SearchResult {
  score: number
  source: string
  preview?: string
  text?: string
}

// Document index types
interface StoredDocument {
  id: string
  name: string
  subject: string
  uploadDate: string
  size: string
  isFocused?: boolean
  extractionStatus?: 'pending' | 'processing' | 'completed' | 'failed'
  pageCount?: number
}

interface StoredChunk {
  docId: string
  source: string
  chunkIndex: number
  content: string
}

interface DocumentIndexFile {
  documents: StoredDocument[]
  chunks: StoredChunk[]
}

const CORPUS_PATH = process.env.CORPUS_PATH
  ? path.join(process.cwd(), process.env.CORPUS_PATH)
  : path.join(process.cwd(), 'data', 'f1_chunks.json')

const DOCUMENT_INDEX_PATH = path.join(process.cwd(), 'data', 'document_index.json')

const ollamaUrl = process.env.OLLAMA_API_URL || 'http://localhost:11434'
const ollamaModel = process.env.OLLAMA_MODEL || 'llama2'

// Web search function using DuckDuckGo API
const performWebSearch = async (query: string): Promise<{ title: string; snippet: string }[]> => {
  try {
    const response = await axios.get('https://api.duckduckgo.com/', {
      params: {
        q: query,
        format: 'json',
        no_html: 1,
        skip_disambig: 1,
      },
      timeout: 10000,
    })

    const results: { title: string; snippet: string }[] = []

    if (response.data.RelatedTopics) {
      const topics = Array.isArray(response.data.RelatedTopics)
        ? response.data.RelatedTopics
        : []

      for (const topic of topics.slice(0, 5)) {
        if (topic.Text && topic.FirstURL) {
          results.push({
            title: topic.Text.split(' - ')[0] || topic.Text,
            snippet: topic.Text,
          })
        }
      }
    }

    return results
  } catch (error) {
    console.error('Web search error:', error)
    return []
  }
}

const getOllamaCompletion = async (prompt: string): Promise<string | null> => {
  try {
    const response = await axios.post(
      `${ollamaUrl}/api/generate`,
      {
        model: ollamaModel,
        prompt,
        stream: false,
      },
      { timeout: 60000 }
    )

    if (response.data && response.data.response) {
      return response.data.response
    }

    return null
  } catch (error) {
    console.error('Error getting completion from Ollama:', error instanceof Error ? error.message : error)
    return null
  }
}

const buildTutorPrompt = (args: {
  message: string
  mode: 'chat' | 'study'
  context?: string
  includeGeneral?: boolean
  isWebSearch?: boolean
}) => {
  const { message, mode, context, includeGeneral, isWebSearch } = args

  // More humanized, ChatGPT-like response style
  const styleGuide = mode === 'study'
    ? `Learning Response Style:
- Start with a clear, easy-to-understand definition
- Break down into 2-3 key points with brief explanations
- Include a simple, relatable example
- End with a quick practice question to test understanding
- Use conversational tone, like a friendly tutor`
    : `Response Style (like ChatGPT):
- Conversational and friendly tone
- Clear and concise explanations
- Use natural paragraphs, not rigid sections
- Include relevant examples when helpful
- Don't over-format with headers and bullet points
- Be direct and helpful`

  if (context && context.trim().length > 0) {
    if (includeGeneral) {
      // Focus mode: Combine RAG + General knowledge (already handled above)
    } else if (isWebSearch) {
      // Web search mode
      return `You are a helpful AI assistant, like ChatGPT.
Use the web search results below as your main source. Be conversational and natural.

${styleGuide}

--- SEARCH RESULTS:
${context}

--- YOUR QUESTION:
${message}

Response:`
    } else {
      // Standard RAG mode
      return `You are a helpful AI learning assistant, like ChatGPT.
Use the provided content as your main source. Be natural and conversational.

${styleGuide}

--- CONTENT:
${context}

--- QUESTION:
${message}

Response:`
    }
  }

  // No context - general knowledge (like regular ChatGPT)
  return `You are a helpful AI assistant, like ChatGPT.
Be conversational, friendly, and helpful. If you're unsure about something, say so honestly.

${styleGuide}

Question: ${message}

Response:`
}

const tokenize = (text: string): string[] => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
}

const buildTfIdf = (docs: string[]): TfIdfResult => {
  const tf: Record<number, Record<string, number>> = {}
  const df: Record<string, number> = {}
  const vocab = new Set<string>()

  docs.forEach((doc, idx) => {
    const tokens = tokenize(doc)
    tf[idx] = {}

    tokens.forEach((t) => {
      vocab.add(t)
      tf[idx][t] = (tf[idx][t] || 0) + 1
    })

    const seen = new Set<string>()
    tokens.forEach((t) => seen.add(t))
    for (const t of seen) df[t] = (df[t] || 0) + 1
  })

  const idf: Record<string, number> = {}
  const N = docs.length || 1
  for (const term of Object.keys(df)) {
    idf[term] = Math.log(1 + N / df[term])
  }

  const vectors: Record<number, Record<string, number>> = {}
  for (const idxStr of Object.keys(tf)) {
    const idx = Number(idxStr)
    vectors[idx] = {}
    for (const [term, count] of Object.entries(tf[idx])) {
      vectors[idx][term] = count * (idf[term] || 0)
    }
  }

  return { vectors, idf, vocab }
}

const dot = (a: Record<string, number>, b: Record<string, number>) => {
  let s = 0
  for (const k of Object.keys(a)) {
    if (b[k]) s += a[k] * b[k]
  }
  return s
}

const norm = (a: Record<string, number>) => {
  let s = 0
  for (const v of Object.values(a)) s += v * v
  return Math.sqrt(s)
}

const toVector = (tokens: string[], idf: Record<string, number>) => {
  const tf: Record<string, number> = {}
  tokens.forEach((t) => {
    tf[t] = (tf[t] || 0) + 1
  })

  const vec: Record<string, number> = {}
  for (const [term, cnt] of Object.entries(tf)) vec[term] = cnt * (idf[term] || 0)
  return vec
}

const searchCorpus = (query: string, corpus: CorpusDocument[]) => {
  const docs = corpus.map((d) => d.content || d.text || '')

  if (docs.length === 0) {
    return []
  }

  const { vectors, idf } = buildTfIdf(docs)
  const qTokens = tokenize(query)
  const qVec = toVector(qTokens, idf)
  const qNorm = norm(qVec)

  const scores: Array<{ idx: number; score: number }> = []
  for (let i = 0; i < docs.length; i++) {
    const v = vectors[i] || {}
    const score = qNorm === 0 || norm(v) === 0 ? 0 : dot(qVec, v) / (qNorm * norm(v))
    scores.push({ idx: i, score })
  }

  scores.sort((a, b) => b.score - a.score)

  const topK = 3
  return scores.slice(0, topK).map((s) => ({
    score: s.score,
    source: corpus[s.idx]?.source || 'Unknown',
    chunkIndex: corpus[s.idx]?.chunkIndex || 0,
    text: docs[s.idx]?.slice(0, 500) || '',
  }))
}

// Read document index from file
const readDocumentIndex = async (): Promise<DocumentIndexFile> => {
  try {
    const raw = await fs.readFile(DOCUMENT_INDEX_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      documents: Array.isArray(parsed?.documents) ? parsed.documents : [],
      chunks: Array.isArray(parsed?.chunks) ? parsed.chunks : [],
    }
  } catch {
    return { documents: [], chunks: [] }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message, mode = 'chat', focusedDocuments = [], type } = await request.json()

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Check if this is a quiz generation request
    if (type === 'quiz') {
      const ollamaPrompt = `You are an educational AI tutor. Generate quiz questions based on the following content.

Content:
${message}

Generate clear, well-structured quiz questions. Format the output properly.`
      const ollamaResponse = await getOllamaCompletion(ollamaPrompt)

      return NextResponse.json({
        reply: ollamaResponse || 'Could not generate quiz questions.',
        timestamp: new Date().toISOString(),
      })
    }

    // Read document index
    const docIndex = await readDocumentIndex()

    // Determine which documents to use based on focus mode
    const focusedDocIds = Array.isArray(focusedDocuments) ? focusedDocuments : []
    const hasFocusedDocs = focusedDocIds.length > 0 && docIndex.chunks.length > 0

    // Prepare corpus based on focus mode
    let corpus: CorpusDocument[] = []
    let docResults: SearchResult[] = []
    let webSearchResults: { title: string; snippet: string }[] = []

    if (hasFocusedDocs) {
      // Filter chunks for focused documents
      const focusedChunks = docIndex.chunks.filter((chunk) =>
        focusedDocIds.includes(chunk.docId)
      )
      corpus = focusedChunks.map((chunk) => ({
        content: chunk.content,
        source: chunk.source,
        chunkIndex: chunk.chunkIndex,
      }))
      docResults = searchCorpus(message, corpus)
    }

    // Build context from document RAG
    let docContext = ''
    if (docResults.length > 0 && docResults[0].score > 0.01) {
      docContext = docResults.map((r) => r.text).join('\n\n')
    }

    // Generate response
    let ollamaResponse: string | null = null

    if (hasFocusedDocs && docContext.trim().length > 0) {
      // Focus mode ON: Combine RAG + General knowledge
      const ollamaPrompt = buildTutorPrompt({
        message,
        mode,
        context: docContext,
        includeGeneral: true, // Flag to include general knowledge
      })
      ollamaResponse = await getOllamaCompletion(ollamaPrompt)
    } else if (!hasFocusedDocs) {
      // Focus mode OFF: Use web search + general knowledge
      // Perform web search
      webSearchResults = await performWebSearch(message)

      let webContext = ''
      if (webSearchResults.length > 0) {
        webContext = webSearchResults
          .map((r) => `${r.title}: ${r.snippet}`)
          .join('\n\n')
      }

      const ollamaPrompt = buildTutorPrompt({
        message,
        mode,
        context: webContext,
        isWebSearch: true,
      })
      ollamaResponse = await getOllamaCompletion(ollamaPrompt)

      // If web search fails or returns empty, try general prompt
      if (!ollamaResponse) {
        const generalPrompt = buildTutorPrompt({
          message,
          mode,
        })
        ollamaResponse = await getOllamaCompletion(generalPrompt)
      }
    } else {
      // No good document matches, use general knowledge
      const generalPrompt = buildTutorPrompt({
        message,
        mode,
      })
      ollamaResponse = await getOllamaCompletion(generalPrompt)
    }

    const reply =
      ollamaResponse ||
      `I could not generate a response right now for "${message}". Please verify your Ollama server is running and the model name is correct.`

    // Format the response
    const hasResults = docResults.length > 0 && docResults[0].score > 0.01
    const hasWebResults = webSearchResults.length > 0
    const humanized = humanizeReply(reply, message, docResults, hasWebResults ? webSearchResults : undefined)

    return NextResponse.json({
      reply: humanized,
      raw: reply,
      results: docResults.map((r) => ({
        score: r.score,
        source: r.source,
        preview: `${(r.text || '').substring(0, 150)}...`,
      })),
      webResults: hasWebResults ? webSearchResults : undefined,
      mode: hasFocusedDocs ? 'focused' : 'general',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      {
        reply: 'Sorry, there was an error processing your request. Please try again.',
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}

const humanizeReply = (
  raw: string,
  query: string,
  results: SearchResult[],
  webResults?: { title: string; snippet: string }[]
) => {
  const hasResults = Array.isArray(results) && results.length > 0 && results[0].score > 0.01
  const hasWebResults = Array.isArray(webResults) && webResults.length > 0

  if (!raw || raw.trim().length === 0) {
    return `I couldn't find a good answer to that. Could you try rephrasing your question? Or if you have a document uploaded, try focusing on it first.`
  }

  // Clean up the response - remove any leading/trailing whitespace
  let cleanedResponse = raw.trim()

  // Add sources at the bottom in a subtle way (like ChatGPT)
  let sourcesInfo = ''
  if (hasResults) {
    const uniqueSources = [...new Set(results.map((r) => r.source))]
    if (uniqueSources.length > 0) {
      sourcesInfo = `\n\n---\n*Sources: ${uniqueSources.join(', ')}*`
    }
  } else if (hasWebResults) {
    const webSources = webResults.slice(0, 3).map((r) => r.title).join(', ')
    if (webSources) {
      sourcesInfo = `\n\n---\n*Based on web search: ${webSources}*`
    }
  }

  return cleanedResponse + sourcesInfo
}
