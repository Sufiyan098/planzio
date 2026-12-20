import axios from 'axios'

export interface AIConfig {
  provider: 'default' | 'custom' | 'ollama' | 'gemini'
  apiKey: string
  baseUrl: string
  model: string
}

const DEFAULT_OLLAMA_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434'
const DEFAULT_OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'granite4.1:3b'
const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest'
const REQUEST_TIMEOUT = 180000

// Model ids only: no quotes, spaces or pasted curl snippets.
const cleanModel = (model?: string) => {
  const value = (model || '').trim()
  if (!value) return ''
  return /^[a-zA-Z0-9._:\/-]+$/.test(value) ? value : ''
}

// Accepts a bare URL or text containing one, and strips trailing slashes.
const normalizeBaseUrl = (raw?: string) => {
  let url = (raw || '').trim()
  if (!url) return ''
  const match = url.match(/https?:\/\/[^\s'"`\\]+/i)
  if (match) url = match[0]
  if (!/^https?:\/\//i.test(url)) return ''
  return url.replace(/\/+$/, '')
}

const ollamaBase = () => normalizeBaseUrl(DEFAULT_OLLAMA_URL) || 'http://localhost:11434'

const ollamaEndpoint = (baseUrl?: string) => {
  const base = normalizeBaseUrl(baseUrl) || ollamaBase()
  if (/\/api\/(generate|chat)$/i.test(base)) return base
  if (/\/v1$/i.test(base)) return `${base}/chat/completions`
  return `${base}/api/generate`
}

const ollamaRoot = (baseUrl?: string) =>
  ollamaEndpoint(baseUrl)
    .replace(/\/api\/(generate|chat)$/i, '')
    .replace(/\/v1\/chat\/completions$/i, '')

const listInstalledModels = async (baseUrl?: string): Promise<string[]> => {
  try {
    const res = await axios.get(`${ollamaRoot(baseUrl)}/api/tags`, { timeout: 5000 })
    return (res.data?.models || []).map((m: any) => m?.name).filter(Boolean)
  } catch {
    return []
  }
}

// Try the configured model first, then known local models. Cloud models that
// are gone (HTTP 410) or unpaid (HTTP 402) are skipped automatically.
const ollamaCandidates = async (preferred: string, baseUrl?: string): Promise<string[]> => {
  const installed = await listInstalledModels(baseUrl)
  const local = installed.filter((m) => !/:cloud$/i.test(m) && !/embed/i.test(m))
  const ordered = [
    preferred,
    cleanModel(process.env.OLLAMA_FALLBACK_MODEL),
    ...local,
    'granite4.1:3b',
  ]
  return Array.from(new Set(ordered.filter(Boolean)))
}

const isLocalUrl = (url: string) => /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(url)

const runOllama = async (
  prompt: string,
  systemPrompt?: string,
  config?: AIConfig
): Promise<string | null> => {
  const endpoint = ollamaEndpoint(config?.baseUrl)

  // A local Ollama is not reachable from Vercel's serverless functions.
  if (process.env.VERCEL && isLocalUrl(endpoint)) {
    console.warn(
      '[AI] Ollama is configured on localhost, which is unreachable from Vercel. ' +
        'Set OLLAMA_API_URL to a public Ollama URL or use GEMINI_API_KEY.'
    )
    return null
  }

  const preferred = cleanModel(config?.model) || DEFAULT_OLLAMA_MODEL
  const candidates = await ollamaCandidates(preferred, config?.baseUrl)
  let lastError: any = null

  for (const model of candidates) {
    try {
      const isChat = /\/api\/chat$|\/chat\/completions$/i.test(endpoint)
      const messages = [
        ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
        { role: 'user', content: prompt },
      ]

      const options = { temperature: 0.7, num_predict: 4096, num_ctx: 8192 }
      const payload = isChat
        ? { model, stream: false, messages, options }
        : {
            model,
            prompt,
            stream: false,
            options,
            ...(systemPrompt ? { system: systemPrompt } : {}),
          }

      const response = await axios.post(endpoint, payload, {
        headers: {
          'Content-Type': 'application/json',
          ...(config?.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        timeout: REQUEST_TIMEOUT,
      })

      const text =
        response.data?.response ??
        response.data?.message?.content ??
        response.data?.choices?.[0]?.message?.content

      if (text) {
        if (model !== preferred) {
          console.warn(`[AI] "${preferred}" unavailable, used "${model}" instead`)
        }
        return text
      }
    } catch (error: any) {
      lastError = error
      const status = error?.response?.status
      const detail =
        error?.response?.data?.error || error?.message || 'unknown error'
      console.warn(
        `[AI] Ollama model "${model}" failed${status ? ` (${status})` : ''}: ${detail}`
      )
    }
  }

  if (lastError) {
    console.error('[AI] All Ollama models failed:', lastError.message)
  }
  return null
}

const runGemini = async (
  prompt: string,
  systemPrompt?: string,
  config?: AIConfig
): Promise<string | null> => {
  const apiKey = config?.apiKey || process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error('[AI] Gemini API key is missing')
    return null
  }

  const model = cleanModel(config?.model) || DEFAULT_GEMINI_MODEL
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  try {
    const response = await axios.post(
      url,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
        generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
      },
      { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
    )

    return (
      response.data?.candidates?.[0]?.content?.parts
        ?.map((part: any) => part?.text || '')
        .join('') || null
    )
  } catch (error: any) {
    const status = error?.response?.status
    const detail = error?.response?.data?.error?.message || error?.message
    console.error(`[AI] Gemini failed${status ? ` (${status})` : ''}: ${detail}`)
    return null
  }
}

const runOpenAICompatible = async (
  prompt: string,
  systemPrompt?: string,
  config?: AIConfig
): Promise<string | null> => {
  const base = normalizeBaseUrl(config?.baseUrl) || 'https://api.openai.com/v1'
  const endpoint = /\/chat\/completions$/i.test(base) ? base : `${base}/chat/completions`
  const model = cleanModel(config?.model) || 'gpt-4o-mini'

  try {
    const response = await axios.post(
      endpoint,
      {
        model,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          ...(config?.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
        timeout: 120000,
      }
    )
    return response.data?.choices?.[0]?.message?.content || null
  } catch (error: any) {
    const status = error?.response?.status
    const detail = error?.response?.data?.error?.message || error?.message
    console.error(`[AI] Custom API failed${status ? ` (${status})` : ''}: ${detail}`)
    return null
  }
}

export const getAICompletion = async (
  prompt: string,
  config?: AIConfig,
  systemPrompt?: string
): Promise<string | null> => {
  let provider =
    config?.provider && config.provider !== 'default' ? config.provider : 'ollama'

  // On Vercel a localhost Ollama cannot work, so prefer Gemini when a key exists.
  const hasGeminiKey = !!(config?.apiKey || process.env.GEMINI_API_KEY)
  if (provider === 'ollama' && process.env.VERCEL && hasGeminiKey) {
    provider = 'gemini'
  }

  try {
    if (provider === 'gemini') {
      const text = await runGemini(prompt, systemPrompt, config)
      if (text) return text
      console.warn('[AI] Gemini unavailable, falling back to local Ollama')
      return await runOllama(prompt, systemPrompt)
    }

    if (provider === 'custom') {
      const text = await runOpenAICompatible(prompt, systemPrompt, config)
      if (text) return text
      console.warn('[AI] Custom API unavailable, falling back to local Ollama')
      return await runOllama(prompt, systemPrompt)
    }

    return await runOllama(prompt, systemPrompt, config)
  } catch (error) {
    console.error(
      '[AI] Completion error:',
      error instanceof Error ? error.message : error
    )
    return null
  }
}
