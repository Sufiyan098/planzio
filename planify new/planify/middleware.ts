import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Edge-compatible security headers (no CSP since it blocks fonts in edge runtime)
export function addSecurityHeaders(request: NextRequest): NextResponse {
  const response = NextResponse.next()

  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY')
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff')
  // XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block')
  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  return response
}

// Routes that should be public (no auth required)
const PUBLIC_API_PREFIXES = [
  '/api/documents',  // document upload is public
  '/api/chat',       // chat is public for now (enable auth later)
  '/api/agent',      // agents are public for now
  '/api/notes',      // notes are public for now (enable auth later)
  '/api/health',
]

// Protected prefixes that require auth
const PROTECTED_PREFIXES = [
  '/api/planner',
]

const isProtected = (path: string): boolean =>
  PROTECTED_PREFIXES.some(prefix => path.startsWith(prefix))

const isPublic = (path: string): boolean =>
  PUBLIC_API_PREFIXES.some(prefix => path.startsWith(prefix))

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ===== SECURITY HEADERS (all routes) =====
  const response = NextResponse.next()
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // ===== CORS PREFLIGHT (all routes) =====
  if (request.method === 'OPTIONS') {
    const origin = request.headers.get('origin')
    const allowedStr = process.env.CORS_ORIGIN || 'http://localhost:3000'
    const allowedOrigins = allowedStr.split(',').map(o => o.trim())

    const response = new NextResponse(null, { status: 204 })
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With'
    )
    response.headers.set('Access-Control-Max-Age', '86400')

    if (origin && (allowedOrigins.includes('*') || allowedOrigins.includes(origin) || allowedOrigins.some(o => {
      try { return new URL(o).hostname === new URL(origin).hostname } catch { return false }
    }))) {
      response.headers.set('Access-Control-Allow-Origin', origin)
      response.headers.set('Access-Control-Allow-Credentials', 'true')
    }

    return response
  }

  // ===== AUTH CHECK (protected routes only) =====
  // NOTE: Full JWT verification should happen in API routes using lib/security.ts
  // Middleware is just a first-pass filter
  if (!isPublic(pathname) && isProtected(pathname)) {
    const authHeader = request.headers.get('authorization')
    const cookieToken = request.cookies.get('auth_token')?.value

    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : cookieToken

    if (!token) {
      // Let the API route handle the 401 — middleware just passes through
      // This allows API routes to return proper JSON errors
      const response = new NextResponse(null, { status: 401 })
      response.headers.set('Content-Type', 'application/json')
      response.headers.set('X-Content-Type-Options', 'nosniff')
      return response
    }
  }

  return response
}

export const config = {
  matcher: [
    // Match all paths except static files and images
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
