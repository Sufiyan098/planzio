import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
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

// Agent definitions
interface Agent {
  id: string
  name: string
  description: string
  keywords: string[]
  color: string
}

const AGENTS: Agent[] = [
  {
    id: 'tutor',
    name: 'Tutor',
    description: 'Explains concepts with examples and analogies',
    keywords: ['explain', 'what is', 'how does', 'definition', 'understand', 'teach', 'learn', 'concept', 'theory', 'meaning'],
    color: 'cyan',
  },
  {
    id: 'quiz',
    name: 'Quiz Master',
    description: 'Creates quizzes and practice questions',
    keywords: ['quiz', 'question', 'test', 'exam', 'practice', 'mcq', 'multiple choice', 'answer'],
    color: 'orange',
  },
  {
    id: 'flashcard',
    name: 'Flashcard Creator',
    description: 'Generates study flashcards',
    keywords: ['flashcard', 'flash card', 'study card', 'memory', 'recall', ' memorize'],
    color: 'purple',
  },
  {
    id: 'summary',
    name: 'Summarizer',
    description: 'Summarizes documents and extracts key points',
    keywords: ['summarize', 'summary', 'key points', 'overview', 'main ideas', 'extract'],
    color: 'green',
  },
  {
    id: 'research',
    name: 'Research Assistant',
    description: 'Finds information from your documents',
    keywords: ['find', 'search', 'look for', ' locate', 'information', 'details'],
    color: 'blue',
  },
  {
    id: 'general',
    name: 'General Assistant',
    description: 'General questions and help',
    keywords: ['help', 'what', 'who', 'when', 'where', 'why', 'can you'],
    color: 'gray',
  },
]

// Agent routing URLs
const AGENT_ENDPOINTS: Record<string, string> = {
  tutor: '/api/agent/tutor',
  quiz: '/api/agent/quiz',
  flashcard: '/api/agent/flashcard',
  summary: '/api/agent/summary',
  research: '/api/agent/research',
  general: '/api/agent/general',
}

// Detect intent using both keywords and LLM
const detectIntent = async (message: string, aiConfig?: any): Promise<string> => {
  const lowerMessage = message.toLowerCase()

  // First, try keyword matching (fast)
  let bestAgent = 'general'
  let bestScore = 0

  for (const agent of AGENTS) {
    for (const keyword of agent.keywords) {
      if (lowerMessage.includes(keyword)) {
        bestAgent = agent.id
        bestScore++
        break
      }
    }
  }

  // If strong keyword match, use it
  if (bestScore >= 2) {
    return bestAgent
  }

  // Otherwise, use LLM for classification (more accurate)
  try {
    const classificationPrompt = `Classify this user message into one of these categories:
- tutor: Explains concepts, teaches topics
- quiz: Creates tests, practice questions
- flashcard: Creates study cards
- summary: Summarizes documents
- research: Finds specific information
- general: Everything else

Message: "${message}"

Respond with ONLY the category name (tutor, quiz, flashcard, summary, research, or general):`

    const result = await getAICompletion(classificationPrompt, aiConfig);
    const cleanedResult = result?.toLowerCase().trim() || '';

    for (const agent of AGENTS) {
      if (cleanedResult.includes(agent.id)) {
        return agent.id
      }
    }
  } catch (error) {
    console.error('Intent detection error:', error)
  }

  return bestAgent
}

// Get agent info by ID
const getAgent = (id: string): Agent | undefined => {
  return AGENTS.find(a => a.id === id)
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
    const requestedAgent = sanitizeString(body?.agent, 50)
    const documents = Array.isArray(body?.documents) ? body.documents : []
    const context = sanitizeString(body?.context, 5000)
    const aiConfig = body?.aiConfig

    if (!message) {
      const response = NextResponse.json({ error: 'Message is required' }, { status: 400 })
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    // Auto-detect intent if no agent specified
    let selectedAgent = requestedAgent
    if (!selectedAgent) {
      selectedAgent = await detectIntent(message, aiConfig)
    }

    const agentInfo = getAgent(selectedAgent || 'general')

    // Route to specialist agent
    const endpoint = AGENT_ENDPOINTS[selectedAgent || 'general']

    let response: any = null
    let usedFallback = false

    if (endpoint) {
      try {
        const host = request.headers.get('host') || 'localhost:3000'
        const protocol = request.headers.get('x-forwarded-proto') || 'http'
        const baseUrl = `${protocol}://${host}`

        const agentResponse = await axios.post(
          `${baseUrl}${endpoint}`,
          { message, documents, context, aiConfig },
          { timeout: 120000 }
        )
        response = agentResponse.data
      } catch (agentError) {
        console.error(`Agent ${selectedAgent} error:`, agentError)
        usedFallback = true
      }
    }

    // Fallback to general chat if agent fails
    if (!response || usedFallback) {
      response = await handleGeneralChat(message, aiConfig, context)
    }

    const finalResponse = NextResponse.json({
      ...response,
      agent: agentInfo,
      intent: selectedAgent,
      rateLimit: { remaining },
    })
    return addSecurityHeaders(addCorsHeaders(finalResponse, request))
  } catch (error) {
    console.error('Orchestrator error:', error)
    const response = NextResponse.json(
      { error: 'Failed to process request', reply: 'Sorry, something went wrong. Please try again.' },
      { status: 500 }
    )
    return addSecurityHeaders(addCorsHeaders(response, request))
  }
}

// Get available agents
export async function GET(request: NextRequest) {
  const response = NextResponse.json({
    agents: AGENTS.map(a => ({
      id: a.id,
      name: a.name,
      description: a.description,
      color: a.color,
    })),
  })
  return addSecurityHeaders(addCorsHeaders(response, request))
}

// Fallback general chat handler
async function handleGeneralChat(message: string, aiConfig?: any, context?: string): Promise<any> {
  try {
    const systemPrompt = `You are a helpful AI assistant, similar to ChatGPT.
Be conversational, friendly, and helpful. Provide clear, direct answers.`

    let prompt = message
    if (context) {
      prompt = `Context from documents:\n${context}\n\nUser: ${message}\n\nProvide a helpful answer based on the context when relevant.`
    }

    const response = await getAICompletion(prompt, aiConfig, systemPrompt);

    return {
      reply: response || 'I could not generate a response.',
    }
  } catch (error) {
    console.error('General chat error:', error)
    return {
      reply: 'Sorry, I could not process your request right now.',
    }
  }
}