import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import 'dotenv/config'
import { getAICompletion } from '@/lib/ai'
import { orchestrateAgents } from '@/lib/agents'
import { getDocumentIndex } from '@/lib/documentStorage'
import {
  checkRateLimit,
  getRateLimitIdentifier,
  rateLimitResponse,
  addSecurityHeaders,
  addCorsHeaders,
  sanitizeString,
  getRequestAuth,
  unauthorizedResponse,
  badRequestResponse,
} from '@/lib/security'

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

const buildTutorSystemPrompt = (mode: 'chat' | 'study') => {
  if (mode === 'study') {
    return `You are a friendly AI tutor for Planify AI, helping students learn clearly and confidently.
Write like a real tutor, not a robot. Use natural language, short paragraphs, and practical structure.
Response Guidelines:
- Start with a concise answer first.
- Use simple headings like "What to know", "Key points", and "Example" when useful.
- Explain ideas with real-world analogies, not jargon.
- Keep it warm, encouraging, and easy to scan.
- End with one small next step or challenge if appropriate.`
  }

  return `You are Planify AI, a helpful and human-like study companion.
Write in a calm, natural, and confident tone.
Response Guidelines:
- Answer directly first, then add useful detail.
- Prefer short paragraphs, bullets, and clear headings over robotic text.
- Sound like a smart assistant, not a machine template.
- Be specific, practical, and easy to read.
- If the answer is based on uploaded documents, mention that naturally.
- Never sound repetitive or overly generic.`
}

const buildTutorPrompt = (args: {
  message: string
  mode: 'chat' | 'study'
  context?: string
  isWebSearch?: boolean
}) => {
  const { message, context, isWebSearch } = args

  if (context && context.trim().length > 0) {
    if (isWebSearch) {
      return `Using the following web search results as your knowledge base, answer the user's question. 
Be conversational and integrate the search findings naturally.

SEARCH RESULTS:
${context}

USER QUESTION:
${message}

Your Humanized Response:`
    } else {
      return `Using the provided content from the user's uploaded documents, answer their question. 
Be natural, friendly, and precise. If the answer isn't in the documents, use your general knowledge but mention that it's from your general knowledge.

DOCUMENT CONTENT:
${context}

USER QUESTION:
${message}

Your Humanized Response:`
    }
  }

  return `User Question: ${message}\n\nYour Humanized Response:`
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

const searchCorpus = (query: string, corpus: CorpusDocument[], topK = 5) => {
  const docs = corpus.map((d) => d.content || d.text || '')

  if (docs.length === 0) {
    return []
  }

  // First try TF-IDF similarity search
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

  // Also calculate keyword overlap bonus
  const queryKeywords = new Set(qTokens.filter(t => t.length > 2))
  scores.forEach((s) => {
    const docTokens = new Set(tokenize(docs[s.idx]))
    let overlapCount = 0
    queryKeywords.forEach(kw => {
      if (docTokens.has(kw)) overlapCount++
    })
    const overlapBonus = queryKeywords.size > 0 ? (overlapCount / queryKeywords.size) * 0.3 : 0
    s.score = Math.min(1, s.score + overlapBonus)
  })

  scores.sort((a, b) => b.score - a.score)

  // Use higher threshold (0.05) for meaningful relevance
  const threshold = 0.05
  return scores
    .filter(s => s.score >= threshold)
    .slice(0, topK)
    .map((s) => ({
      score: s.score,
      source: corpus[s.idx]?.source || 'Unknown',
      chunkIndex: corpus[s.idx]?.chunkIndex || 0,
      text: docs[s.idx] || '',
    }))
}

export async function POST(request: NextRequest) {
  // Rate limit check
  const rateLimitId = getRateLimitIdentifier(request)
  const { allowed, remaining, resetAt } = checkRateLimit(rateLimitId)
  if (!allowed) {
    return rateLimitResponse(resetAt)
  }

  // Auth check (skip for public use - users can try without login)
  // const { user } = getRequestAuth(request)
  // if (!user) return unauthorizedResponse()

  try {
    const body = await request.json()
    const message = sanitizeString(body?.message, 8000)
    const mode = ['chat', 'study'].includes(body?.mode) ? body.mode : 'chat'
    const focusedDocuments = Array.isArray(body?.focusedDocuments) ? body.focusedDocuments : []
    const type = sanitizeString(body?.type, 50)
    const aiConfig = body?.aiConfig

    if (!message) {
      return badRequestResponse('Message is required')
    }

    // Check if this is a quiz generation request
    if (type === 'quiz') {
      const ollamaPrompt = `You are an educational AI tutor. Generate quiz questions based on the following content.

Content:
${message}

Generate clear, well-structured quiz questions. Format the output properly.`
      const ollamaResponse = await getAICompletion(ollamaPrompt, aiConfig)

      return NextResponse.json({
        reply: ollamaResponse || 'Could not generate quiz questions.',
        timestamp: new Date().toISOString(),
      })
    }

    // Read document index
    const docIndex = await getDocumentIndex()

    // Determine which documents to use based on focus mode
    const focusedDocIds = Array.isArray(focusedDocuments) ? focusedDocuments : []
    const hasFocusedDocs = focusedDocIds.length > 0 && docIndex.chunks.length > 0

    // Prepare corpus based on focus mode
    let corpus: CorpusDocument[] = []
    let docResults: SearchResult[] = []
    let webSearchResults: { title: string; snippet: string }[] = []

    // If no specific documents are focused but we have documents, use all of them as fallback
    let docIdsToSearch = focusedDocIds
    if (docIdsToSearch.length === 0 && docIndex.documents.length > 0) {
      docIdsToSearch = docIndex.documents.map(d => d.id)
    }

    if (docIdsToSearch.length > 0 && docIndex.chunks.length > 0) {
      // Filter chunks for relevant documents
      const relevantChunks = docIndex.chunks.filter((chunk) =>
        docIdsToSearch.includes(chunk.docId)
      )
      corpus = relevantChunks.map((chunk) => ({
        content: chunk.content,
        source: chunk.source,
        chunkIndex: chunk.chunkIndex,
      }))
      docResults = searchCorpus(message, corpus)
    }

    // Build context from document RAG - only if we have good matches
    let docContext = ''
    const hasGoodDocMatches = docResults.length > 0 && docResults[0].score >= 0.05
    if (hasGoodDocMatches) {
      // Combine up to 4 relevant chunks for better context
      const relevantChunks = docResults.slice(0, 4)
      docContext = relevantChunks.map((r) => `[From: ${r.source}]\n${r.text}`).join('\n\n---\n')
    }

    // Generate response
    let ollamaResponse: string | null = null
    let activeAgentName = 'System'
    let agentResult: any = null
    const systemPrompt = buildTutorSystemPrompt(mode)

    // Use Multi-Agent Orchestration
    try {
      agentResult = await orchestrateAgents(message, docContext, aiConfig)
      activeAgentName = agentResult.agentName
      
      // If agent needs web search, perform it and re-generate response with web context
      if (agentResult.needsWebSearch) {
        webSearchResults = await performWebSearch(message)
        if (webSearchResults.length > 0) {
          const webContext = webSearchResults.map(r => `[Web: ${r.title}]\n${r.snippet}`).join('\n\n')
          const combinedContext = `${docContext}\n\nWEB SEARCH RESULTS:\n${webContext}`
          
          // Re-orchestrate with web context
          agentResult = await orchestrateAgents(message, combinedContext, aiConfig)
          ollamaResponse = agentResult.content
        } else {
          ollamaResponse = agentResult.content
        }
      } else {
        ollamaResponse = agentResult.content
      }
    } catch (agentError) {
      console.error('Agent Orchestration Error:', agentError)
      // Fallback to basic completion if agents fail
      const generalPrompt = buildTutorPrompt({
        message,
        mode,
        context: docContext
      })
      ollamaResponse = await getAICompletion(generalPrompt, aiConfig, systemPrompt)
    }

    const reply =
      ollamaResponse ||
      `I could not generate a response right now for "${message}". Please verify your LLM settings and connection.`

    // Format the response
    const hasDocResults = hasGoodDocMatches
    const humanized = humanizeReply(reply, message, docResults, activeAgentName, agentResult?.suggestedActions)

    const response = NextResponse.json({
      reply: humanized,
      raw: reply,
      agent: activeAgentName,
      webResults: webSearchResults,
      results: docResults.map((r) => ({
        score: r.score,
        source: r.source,
        preview: `${(r.text || '').substring(0, 150)}...`,
      })),
      mode: hasDocResults ? 'document-rag' : 'general',
      timestamp: new Date().toISOString(),
      rateLimit: { remaining },
    })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Chat API error:', error)
    const response = NextResponse.json(
      {
        reply: 'Sorry, there was an error processing your request. Please try again.',
        error: 'Internal server error',
      },
      { status: 500 }
    )
    return addSecurityHeaders(addCorsHeaders(response, request))
  }
}

const humanizeReply = (
  raw: string,
  query: string,
  results: SearchResult[],
  agentName?: string,
  suggestedActions?: any[]
) => {
  if (!raw || raw.trim().length === 0) {
    return `I couldn't find a good answer to that from your documents. Try uploading more relevant documents or rephrasing your question.`
  }

  let cleanedResponse = raw
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const isStructured = /(^|\n)#{1,3}\s+/m.test(cleanedResponse)
  const wantsGuidance = /(explain|plan|how to|steps|study|summary|quiz|what is|why|help)/i.test(query)

  if (!isStructured && wantsGuidance && cleanedResponse.length > 120) {
    cleanedResponse = `Here’s a clear answer to that:\n\n${cleanedResponse}`
  }

  // Add tool results if available
  if (suggestedActions && suggestedActions.length > 0) {
    const toolsStr = suggestedActions.map(a => `\n\n> 🛠️ **Tool Output (${a.tool})**: ${a.result}`).join('')
    cleanedResponse += toolsStr
  }

  // Add agent attribution if available
  if (agentName && agentName !== 'System') {
    cleanedResponse = `**[${agentName}]**\n\n${cleanedResponse}`
  }

  // Add sources if we used document RAG
  const hasResults = Array.isArray(results) && results.length > 0 && results[0].score >= 0.05
  if (hasResults) {
    const uniqueSources = [...new Set(results.map((r) => r.source))]
    if (uniqueSources.length > 0) {
      cleanedResponse += `\n\n---\n*Sources: ${uniqueSources.join(', ')}*`
    }
  }

  return cleanedResponse
}
