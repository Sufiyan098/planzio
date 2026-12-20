import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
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

const searchCorpus = (query: string, corpus: any[]) => {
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

  return scores.filter(s => s.score >= 0.01).slice(0, 10).map((s) => ({
    score: s.score,
    source: corpus[s.idx]?.source || 'Unknown',
    text: docs[s.idx] || '',
  }))
}

// Web search function
const performWebSearch = async (query: string): Promise<{ title: string; snippet: string }[]> => {
  try {
    const response = await axios.get('https://api.duckduckgo.com/', {
      params: { q: query, format: 'json', no_html: 1, skip_disambig: 1 },
      timeout: 10000,
    })

    const results: { title: string; snippet: string }[] = []
    if (response.data.RelatedTopics) {
      const topics = Array.isArray(response.data.RelatedTopics) ? response.data.RelatedTopics : []
      for (const topic of topics.slice(0, 5)) {
        if (topic.Text && topic.FirstURL) {
          results.push({ title: topic.Text.split(' - ')[0] || topic.Text, snippet: topic.Text })
        }
      }
    }
    return results
  } catch (error) {
    console.error('Web search error:', error)
    return []
  }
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
    const useWeb = Boolean(body?.useWeb)
    const aiConfig = body?.aiConfig

    if (!message) {
      const response = NextResponse.json({ error: 'Message is required' }, { status: 400 })
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    const docIndex = await getDocumentIndex()
    let docResults: any[] = []
    let webResults: { title: string; snippet: string }[] = []
    let sources: string[] = []

    // Search documents
    if (docIndex.chunks.length > 0) {
      const corpus = docIndex.chunks.map((chunk: any) => ({
        content: chunk.content,
        source: chunk.source,
      }))
      docResults = searchCorpus(message, corpus)
      if (docResults.length > 0) {
        sources = [...new Set(docResults.map((r) => r.source))]
      }
    }

    // Optionally search web
    if (useWeb || docResults.length === 0) {
      webResults = await performWebSearch(message)
    }

    const docContext = docResults.length > 0
      ? docResults.map((r) => `[From: ${r.source}]\n${r.text}`).join('\n\n---\n')
      : ''

    const webContext = webResults.length > 0
      ? webResults.map((r) => `${r.title}: ${r.snippet}`).join('\n\n')
      : ''

    let combinedContext = ''
    if (docContext && webContext) {
      combinedContext = `DOCUMENT RESULTS:\n${docContext}\n\nWEB SEARCH RESULTS:\n${webContext}`
    } else if (docContext) {
      combinedContext = docContext
    } else if (webContext) {
      combinedContext = webContext
    }

    const systemPrompt = `You are a research assistant. Provide comprehensive, accurate, and well-cited information.`

    const prompt = combinedContext
      ? `Based on the following research results, provide a comprehensive answer to the user's question.\n\n${combinedContext}\n\nQUESTION: ${message}\n\nAnswer:`
      : `Answer this research question:\n\n${message}\n\nProvide a clear, informative response:`

    const reply = await getAICompletion(prompt, aiConfig, systemPrompt)

    const response = NextResponse.json({
      reply: reply || 'I could not find the information requested.',
      sources: sources.length > 0 ? sources : undefined,
      webResults: webResults.length > 0 ? webResults : undefined,
      type: 'research',
      rateLimit: { remaining },
    })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Research agent error:', error)
    const res = NextResponse.json(
      { error: 'Research failed', reply: 'Sorry, I could not find that information right now.' },
      { status: 500 }
    )
    return addSecurityHeaders(addCorsHeaders(res, request))
  }
}
