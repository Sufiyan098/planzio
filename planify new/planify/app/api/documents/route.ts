import { NextRequest, NextResponse } from 'next/server'
import zlib from 'zlib'
import {
  createDocument,
  deleteDocument,
  getDocumentIndex,
  updateDocument,
} from '@/lib/documentStorage'
import {
  checkRateLimit,
  getRateLimitIdentifier,
  rateLimitResponse,
  addSecurityHeaders,
  addCorsHeaders,
  sanitizeString,
  validateFileType,
} from '@/lib/security'

type ExtractionStatus = 'pending' | 'processing' | 'completed' | 'failed'

// PPTX extraction - PPTX is a ZIP file containing XML
const extractPptxText = async (buffer: Buffer): Promise<string> => {
  try {
    // We'll use a simple approach to extract text from PPTX XML
    // First, save buffer to temp file or use in-memory approach
    const AdmZip = require('adm-zip')
    const zip = new AdmZip(buffer)
    const zipEntries = zip.getEntries()

    let fullText = ''

    for (const entry of zipEntries) {
      // Only process slide XML files
      if (entry.entryName.match(/ppt\/slides\/slide\d+\.xml/)) {
        const content = entry.getData().toString('utf8')
        // Extract text from XML
        const textMatches = content.match(/<a:t>([^<]*)<\/a:t>/g) || []
        for (const match of textMatches) {
          const text = match.replace(/<a:t>|<\/a:t>/g, '').trim()
          if (text) {
            fullText += text + '\n'
          }
        }
      }
    }

    return fullText.trim()
  } catch (error) {
    console.error('PPTX extraction error:', error)
    return ''
  }
}

interface StoredDocument {
  id: string
  name: string
  subject: string
  uploadDate: string
  size: string
  isFocused?: boolean
  extractionStatus?: ExtractionStatus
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

const toSizeLabel = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

const splitIntoChunks = (text: string, chunkSize = 1200, overlap = 200) => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []

  const out: string[] = []
  let i = 0
  while (i < clean.length) {
    const chunk = clean.slice(i, i + chunkSize).trim()
    if (chunk) out.push(chunk)
    if (i + chunkSize >= clean.length) break
    i += Math.max(1, chunkSize - overlap)
  }
  return out
}

const decodePdfEscapes = (value: string) => {
  return value
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
}

const extractTextOperators = (input: string) => {
  const textParts: string[] = []

  const tj = /\(([^)]*(?:\\.[^)]*)*)\)\s*Tj/g
  let m: RegExpExecArray | null
  while ((m = tj.exec(input)) !== null) {
    const v = decodePdfEscapes(m[1]).trim()
    if (v) textParts.push(v)
  }

  const tjArray = /\[(.*?)\]\s*TJ/g
  while ((m = tjArray.exec(input)) !== null) {
    const inner = m[1]
    const parts = inner.match(/\(([^)]*(?:\\.[^)]*)*)\)/g) || []
    const joined = parts
      .map((p) => decodePdfEscapes(p.slice(1, -1)))
      .join('')
      .trim()
    if (joined) textParts.push(joined)
  }

  if (textParts.length === 0) {
    const fallback = input.match(/\(([^)]{3,})\)/g) || []
    for (const p of fallback) {
      const v = decodePdfEscapes(p.slice(1, -1)).trim()
      if (v) textParts.push(v)
    }
  }

  return textParts.join('\n')
}

const extractPdfText = (buffer: Buffer) => {
  const latin = buffer.toString('latin1')
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g
  const parts: string[] = []
  let match: RegExpExecArray | null

  while ((match = streamRegex.exec(latin)) !== null) {
    const raw = Buffer.from(match[1], 'latin1')
    const candidateTexts: string[] = []
    candidateTexts.push(extractTextOperators(raw.toString('latin1')))
    try {
      const inflated = zlib.inflateSync(raw)
      candidateTexts.push(extractTextOperators(inflated.toString('latin1')))
    } catch {
      // Not all streams are compressed.
    }
    for (const t of candidateTexts) {
      if (t && t.trim().length > 0) parts.push(t.trim())
    }
  }

  return parts.join('\n').trim()
}

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const index = await getDocumentIndex()
    const response = NextResponse.json({ documents: index.documents })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Document GET error:', error)
    const response = NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
    return addSecurityHeaders(response)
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
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      const response = NextResponse.json({ error: 'Missing file upload' }, { status: 400 })
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !['pdf', 'txt', 'pptx'].includes(ext)) {
      const response = NextResponse.json(
        { error: 'Unsupported file type. Upload PDF, TXT, or PPTX.' },
        { status: 400 }
      )
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      const response = NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
      return addSecurityHeaders(addCorsHeaders(response, request))
    }

    const buf = Buffer.from(await file.arrayBuffer())
    let extractedText = ''

    if (ext === 'txt') {
      extractedText = buf.toString('utf8')
    } else if (ext === 'pdf') {
      extractedText = extractPdfText(buf)
    } else if (ext === 'pptx') {
      extractedText = await extractPptxText(buf)
    }

    if (!extractedText || extractedText.trim().length < 40) {
      return NextResponse.json(
        { error: 'Could not extract enough text from this file.' },
        { status: 422 }
      )
    }

    const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const chunkTexts = splitIntoChunks(extractedText)
    const chunks: StoredChunk[] = chunkTexts.map((content, i) => ({
      docId,
      source: file.name,
      chunkIndex: i,
      content,
    }))

    const now = new Date()
    const document: StoredDocument = {
      id: docId,
      name: file.name,
      subject: 'General',
      uploadDate: now.toISOString().slice(0, 10),
      size: toSizeLabel(file.size),
      isFocused: true,
      extractionStatus: 'completed',
      pageCount: undefined,
    }

    await createDocument(document, chunks)

    const response = NextResponse.json({ document, chunkCount: chunks.length })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Document upload error:', error)
    const response = NextResponse.json({ error: 'Failed to process upload' }, { status: 500 })
    return addSecurityHeaders(response)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const id = sanitizeString(body?.id)
    if (!id) {
      const response = NextResponse.json({ error: 'Document id required' }, { status: 400 })
      return addSecurityHeaders(response)
    }

    const deleted = await deleteDocument(id)
    if (!deleted) {
      const response = NextResponse.json({ error: 'Document not found' }, { status: 404 })
      return addSecurityHeaders(response)
    }

    const response = NextResponse.json({ ok: true })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Document delete error:', error)
    const response = NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    return addSecurityHeaders(response)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, action } = body

    if (!id) {
      const response = NextResponse.json({ error: 'Document id required' }, { status: 400 })
      return addSecurityHeaders(response)
    }

    if (action !== 'toggle-focus' && action !== 'reindex') {
      const response = NextResponse.json({ error: 'Invalid action' }, { status: 400 })
      return addSecurityHeaders(response)
    }

    const result = await updateDocument(id, action)
    if (!result) {
      const response = NextResponse.json({ error: 'Document not found' }, { status: 404 })
      return addSecurityHeaders(response)
    }

    const response = NextResponse.json({ ok: true, ...result })
    return addSecurityHeaders(addCorsHeaders(response, request))
  } catch (error) {
    console.error('Document update error:', error)
    const response = NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
    return addSecurityHeaders(response)
  }
}
