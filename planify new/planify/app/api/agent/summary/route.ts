import { NextRequest, NextResponse } from 'next/server'
import 'dotenv/config'
import { getAICompletion } from '@/lib/ai'
import { getDocumentIndex } from '@/lib/documentStorage'
import {
  checkRateLimit,
  getRateLimitIdentifier,
  rateLimitResponse,
  addSecurityHeaders,
  addCorsHeaders,
  sanitizeString,
} from '@/lib/security'

interface CorpusDocument {
  content?: string
  text?: string
  source?: string
  chunkIndex?: number
}

interface SearchResult {
  score: number
  source: string
  text: string
}

const tokenize = (text: string): string[] => {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
}

const buildTfIdf = (docs: string[]) => {
  const tf: Record<number, Record<string, number>> = {}
  const df: Record<string, number> = {}

  docs.forEach((doc, idx) => {
    const tokens = tokenize(doc)
    tf[idx] = {}
    tokens.forEach((t) => { tf[idx][t] = (tf[idx][t] || 0) + 1 })
    const seen = new Set<string>()
    tokens.forEach((t) => seen.add(t))
    for (const t of seen) df[t] = (df[t] || 0) + 1
  })

  const idf: Record<string, number> = {}
  const N = docs.length || 1
  for (const term of Object.keys(df)) idf[term] = Math.log(1 + N / df[term])

  const vectors: Record<number, Record<string, number>> = {}
  for (const idxStr of Object.keys(tf)) {
    const idx = Number(idxStr)
    vectors[idx] = {}
    for (const [term, count] of Object.entries(tf[idx])) {
      vectors[idx][term] = count * (idf[term] || 0)
    }
  }
  return { vectors, idf }
}

const dot = (a: Record<string, number>, b: Record<string, number>) => {
  let s = 0
  for (const k of Object.keys(a)) if (b[k]) s += a[k] * b[k]
  return s
}

const norm = (a: Record<string, number>) => {
  let s = 0
  for (const v of Object.values(a)) s += v * v
  return Math.sqrt(s)
}

const toVector = (tokens: string[], idf: Record<string, number>) => {
  const tf: Record<string, number> = {}
  tokens.forEach((t) => { tf[t] = (tf[t] || 0) + 1 })
  const vec: Record<string, number> = {}
  for (const [term, cnt] of Object.entries(tf)) vec[term] = cnt * (idf[term] || 0)
  return vec
}

const searchCorpus = (query: string, corpus: CorpusDocument[]): SearchResult[] => {
  const docs = corpus.map((d) => d.content || d.text || '')
  if (docs.length === 0) return []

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

  return scores.filter(s => s.score >= 0.01).slice(0, 8).map((s) => ({
    score: s.score,
    source: corpus[s.idx]?.source || 'Unknown',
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

  try {
    const body = await request.json()
    const message = sanitizeString(body?.message, 8000)
    const style = sanitizeString(body?.style, 20)
    const aiConfig = body?.aiConfig

    if (!message) {
      const response = NextResponse.json({ error: 'Message is required' }, { status: 400 })
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    // Get document context - for summary, get ALL relevant docs
    const docIndex = await getDocumentIndex()
    let docContext = ''
    let sources: string[] = []

    if (docIndex.chunks.length > 0) {
      const corpus = docIndex.chunks.map((chunk: any) => ({
        content: chunk.content,
        source: chunk.source,
        chunkIndex: chunk.chunkIndex,
      }))
      const results = searchCorpus(message, corpus)
      if (results.length > 0) {
        // Combine all results for comprehensive summary
        docContext = results.map((r) => r.text).join('\n\n---\n')
        sources = [...new Set(results.map((r) => r.source))]
      }
    }

    const systemPrompt = `You are an expert at summarizing content clearly and accurately.`

    const styleInstructions: Record<string, string> = {
      brief: 'Create a brief 3-5 sentence summary of the main points.',
      detailed: 'Create a comprehensive summary with sections: Overview, Key Points, and Conclusion.',
      bullet: 'Create a summary using bullet points for key ideas.',
      outline: 'Create a structured outline with main topics and subtopics.',
    }

    const prompt = `You are an expert at summarizing content. Summarize the following content.

${styleInstructions[style] || styleInstructions.detailed}

CONTENT:
${docContext || message}

Summary:`

    const reply = await getAICompletion(prompt, aiConfig, systemPrompt)

    const safeStyle = ['brief', 'detailed', 'bullet', 'outline'].includes(style) ? style : 'detailed'
    const response = NextResponse.json({
      reply: reply || 'I could not generate a summary at this time.',
      sources: sources.length > 0 ? sources : undefined,
      type: 'summary',
      style: safeStyle,
      rateLimit: { remaining },
    })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Summary agent error:', error)
    const response = NextResponse.json(
      { error: 'Summary generation failed', reply: 'Sorry, I could not generate a summary right now.' },
      { status: 500 }
    )
    return addSecurityHeaders(addCorsHeaders(response, request))
  }
}
