import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import zlib from 'zlib'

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

const DOCUMENT_INDEX_PATH = path.join(process.cwd(), 'data', 'document_index.json')

const toSizeLabel = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

const splitIntoChunks = (text: string, chunkSize = 900, overlap = 140) => {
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

const readIndexFile = async (): Promise<DocumentIndexFile> => {
  try {
    const raw = await fs.readFile(DOCUMENT_INDEX_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    const documents = Array.isArray(parsed?.documents) ? parsed.documents : []
    const chunks = Array.isArray(parsed?.chunks) ? parsed.chunks : []
    return { documents, chunks }
  } catch {
    return { documents: [], chunks: [] }
  }
}

const writeIndexFile = async (value: DocumentIndexFile) => {
  await fs.mkdir(path.dirname(DOCUMENT_INDEX_PATH), { recursive: true })
  await fs.writeFile(DOCUMENT_INDEX_PATH, JSON.stringify(value, null, 2), 'utf8')
}

export async function GET() {
  const index = await readIndexFile()
  return NextResponse.json({ documents: index.documents })
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'Missing file upload' }, { status: 400 })
    }

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !['pdf', 'txt', 'pptx'].includes(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload PDF, TXT, or PPTX.' },
        { status: 400 }
      )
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

    const index = await readIndexFile()
    index.documents.unshift(document)
    index.chunks.push(...chunks)
    await writeIndexFile(index)

    return NextResponse.json({ document, chunkCount: chunks.length })
  } catch (error) {
    console.error('Document upload error:', error)
    return NextResponse.json({ error: 'Failed to process upload' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const id = String(body?.id || '')
    if (!id) return NextResponse.json({ error: 'Document id required' }, { status: 400 })

    const index = await readIndexFile()
    index.documents = index.documents.filter((d) => d.id !== id)
    index.chunks = index.chunks.filter((c) => c.docId !== id)
    await writeIndexFile(index)

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Document delete error:', error)
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, action } = body

    if (!id) {
      return NextResponse.json({ error: 'Document id required' }, { status: 400 })
    }

    const index = await readIndexFile()
    const docIndex = index.documents.findIndex((d) => d.id === id)

    if (docIndex === -1) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    if (action === 'toggle-focus') {
      // Toggle focus mode
      index.documents[docIndex].isFocused = !index.documents[docIndex].isFocused
      await writeIndexFile(index)
      return NextResponse.json({ ok: true, isFocused: index.documents[docIndex].isFocused })
    }

    if (action === 'reindex') {
      // For reindex, we'd normally re-extract text and re-chunk
      // For now, just mark it as ready
      index.documents[docIndex].extractionStatus = 'completed'
      await writeIndexFile(index)
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Document update error:', error)
    return NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
  }
}
