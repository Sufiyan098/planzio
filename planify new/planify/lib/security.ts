import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// ============== JWT AUTH ==============

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    console.warn('[Security] JWT_SECRET not set, using fallback - DO NOT USE IN PRODUCTION')
    return 'planzio-dev-fallback-secret-do-not-use-in-prod'
  }
  return secret
}

export interface AuthUser {
  id: string
  email: string
  name?: string
}

export interface RequestAuth {
  user: AuthUser | null
  token: string | null
}

export const verifyToken = (token: string): AuthUser | null => {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthUser & { iat?: number; exp?: number }
    return {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
    }
  } catch {
    return null
  }
}

export const extractToken = (request: NextRequest): string | null => {
  // Check Authorization header first
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }

  // Check cookies (httpOnly cookie)
  const cookieToken = request.cookies.get('auth_token')?.value
  if (cookieToken) {
    return cookieToken
  }

  return null
}

export const getRequestAuth = (request: NextRequest): RequestAuth => {
  const token = extractToken(request)
  if (!token) return { user: null, token: null }

  const user = verifyToken(token)
  return { user, token }
}

// ============== RATE LIMITING ==============

interface RateLimitEntry {
  count: number
  resetAt: number
}

// In-memory store (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>()

export const RATE_LIMIT_WINDOW_MS = 60 * 1000 // 1 minute
export const RATE_LIMIT_MAX_REQUESTS = 60 // per window

export const checkRateLimit = (identifier: string): { allowed: boolean; remaining: number; resetAt: number } => {
  const now = Date.now()
  const entry = rateLimitStore.get(identifier)

  if (!entry || now > entry.resetAt) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS
    rateLimitStore.set(identifier, { count: 1, resetAt })
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt }
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt }
  }

  entry.count++
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - entry.count, resetAt: entry.resetAt }
}

export const getRateLimitIdentifier = (request: NextRequest): string => {
  // Use IP as identifier (use X-Forwarded-For in production behind proxy)
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'anonymous'
  return `rate_limit:${ip}`
}

export const rateLimitResponse = (resetAt: number) => {
  const seconds = Math.ceil((resetAt - Date.now()) / 1000)
  return new NextResponse(
    JSON.stringify({ error: 'Too many requests. Please slow down.', retryAfter: seconds }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(seconds),
        'X-RateLimit-Reset': String(resetAt),
      },
    }
  )
}

// ============== CORS ==============

export const getCorsOrigins = (): string[] => {
  const envOrigin = process.env.CORS_ORIGIN
  if (envOrigin) {
    return envOrigin.split(',').map(o => o.trim())
  }
  // Default to localhost for dev
  return ['http://localhost:3000', 'http://localhost:3001']
}

export const isOriginAllowed = (origin: string | null, allowedOrigins: string[]): boolean => {
  if (!origin) return true // Allow requests without origin (SSR, curl, etc.)
  return allowedOrigins.some(allowed =>
    allowed === '*' || allowed === origin || new URL(allowed).hostname === new URL(origin).hostname
  )
}

export const addCorsHeaders = (
  response: NextResponse,
  request: NextRequest
): NextResponse => {
  const origin = request.headers.get('origin')
  const allowedOrigins = getCorsOrigins()

  if (isOriginAllowed(origin, allowedOrigins)) {
    response.headers.set('Access-Control-Allow-Origin', origin || allowedOrigins[0])
  }

  response.headers.set('Access-Control-Allow-Credentials', 'true')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Requested-With, X-API-Key'
  )
  response.headers.set('Access-Control-Max-Age', '86400') // 24 hours

  return response
}

// ============== SECURITY HEADERS ==============

export const addSecurityHeaders = (response: NextResponse): NextResponse => {
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY')
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff')
  // Prevent XSS
  response.headers.set('X-XSS-Protection', '1; mode=block')
  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
    "font-src 'self' https://cdnjs.cloudflare.com data:; " +
    "img-src 'self' data: blob:; " +
    "connect-src 'self' http://localhost:11434 https://api.openai.com https://api.anthropic.com; " +
    "frame-ancestors 'none';"
  )
  // Permissions policy (disable features not needed)
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=()'
  )

  return response
}

// ============== INPUT VALIDATION ==============

export const sanitizeString = (input: unknown, maxLength = 10000): string => {
  if (typeof input !== 'string') return ''
  return input.slice(0, maxLength).replace(/[\x00-\x1F\x7F]/g, '')
}

export const validateFileType = (filename: string, allowed: string[]): boolean => {
  const ext = filename.split('.').pop()?.toLowerCase()
  return ext !== undefined && allowed.includes(ext)
}

// ============== ERROR RESPONSES ==============

export const unauthorizedResponse = (message = 'Authentication required') =>
  new NextResponse(JSON.stringify({ error: message }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  })

export const forbiddenResponse = (message = 'Access denied') =>
  new NextResponse(JSON.stringify({ error: message }), {
    status: 403,
    headers: { 'Content-Type': 'application/json' },
  })

export const badRequestResponse = (message: string) =>
  new NextResponse(JSON.stringify({ error: message }), {
    status: 400,
    headers: { 'Content-Type': 'application/json' },
  })
