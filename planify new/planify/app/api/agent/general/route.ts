import { NextRequest, NextResponse } from 'next/server'
import 'dotenv/config'
import { getAICompletion } from '@/lib/ai'
import {
  checkRateLimit,
  getRateLimitIdentifier,
  rateLimitResponse,
  addSecurityHeaders,
  addCorsHeaders,
  sanitizeString,
} from '@/lib/security'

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
    const context = sanitizeString(body?.context, 5000)
    const aiConfig = body?.aiConfig

    if (!message) {
      const response = NextResponse.json({ error: 'Message is required' }, { status: 400 })
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    const systemPrompt = `You are a friendly, helpful AI assistant (like ChatGPT).
Be conversational, warm, and direct. Provide clear answers with helpful context when needed.
If you don't know something, be honest about it.`

    let prompt = message
    if (context) {
      prompt = `Context: ${context}\n\nUser: ${message}\n\nPlease provide a helpful answer based on the context when relevant.`
    }

    const reply = await getAICompletion(prompt, aiConfig, systemPrompt)

    const response = NextResponse.json({
      reply: reply || 'I could not generate a response at this time.',
      type: 'general',
      rateLimit: { remaining },
    })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('General agent error:', error)
    const response = NextResponse.json(
      { error: 'General chat failed', reply: 'Sorry, I could not respond right now.' },
      { status: 500 }
    )
    return addSecurityHeaders(addCorsHeaders(response, request))
  }
}
