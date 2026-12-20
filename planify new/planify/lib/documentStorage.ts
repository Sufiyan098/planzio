import fs from 'fs/promises'
import path from 'path'
import { getDatabase } from './mongodb'

export interface StoredDocument {
  id: string
  name: string
  subject: string
  uploadDate: string
  size: string
  isFocused?: boolean
  extractionStatus?: 'pending' | 'processing' | 'completed' | 'failed'
  pageCount?: number
}

export interface StoredChunk {
  docId: string
  source: string
  chunkIndex: number
  content: string
}

export interface DocumentIndex {
  documents: StoredDocument[]
  chunks: StoredChunk[]
}

// Vercel functions can only write to /tmp (ephemeral). Locally we use data/.
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'planify')
  : path.join(process.cwd(), 'data')

const LOCAL_INDEX_PATH = path.join(DATA_DIR, 'document_index.json')

const emptyIndex = (): DocumentIndex => ({ documents: [], chunks: [] })

async function readLocalIndex(): Promise<DocumentIndex> {
  try {
    const raw = await fs.readFile(LOCAL_INDEX_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      documents: Array.isArray(parsed.documents) ? parsed.documents : [],
      chunks: Array.isArray(parsed.chunks) ? parsed.chunks : [],
    }
  } catch {
    return emptyIndex()
  }
}

async function writeLocalIndex(index: DocumentIndex) {
  await fs.mkdir(path.dirname(LOCAL_INDEX_PATH), { recursive: true })
  await fs.writeFile(LOCAL_INDEX_PATH, JSON.stringify(index, null, 2), 'utf8')
}

async function tryDatabase() {
  try {
    return await getDatabase()
  } catch (error: any) {
    console.warn('[documents] MongoDB unavailable, using local file:', error?.message)
    return null
  }
}

export async function getDocumentIndex(): Promise<DocumentIndex> {
  const db = await tryDatabase()
  if (!db) return readLocalIndex()

  try {
    const [documents, chunks] = await Promise.all([
      db.collection<StoredDocument>('documents')
        .find({}, { projection: { _id: 0 } })
        .sort({ uploadDate: -1 })
        .toArray(),
      db.collection<StoredChunk>('documentChunks')
        .find({}, { projection: { _id: 0 } })
        .sort({ docId: 1, chunkIndex: 1 })
        .toArray(),
    ])
    return { documents, chunks }
  } catch (error: any) {
    console.warn('[documents] MongoDB read failed, using local file:', error?.message)
    return readLocalIndex()
  }
}

export async function createDocument(document: StoredDocument, chunks: StoredChunk[]) {
  const db = await tryDatabase()
  if (db) {
    try {
      await db.collection<StoredDocument>('documents').insertOne(document)
      if (chunks.length > 0) {
        await db.collection<StoredChunk>('documentChunks').insertMany(chunks)
      }
      return
    } catch (error: any) {
      console.warn('[documents] MongoDB write failed, using local file:', error?.message)
      await Promise.all([
        db.collection('documents').deleteOne({ id: document.id }).catch(() => {}),
        db.collection('documentChunks').deleteMany({ docId: document.id }).catch(() => {}),
      ])
    }
  }

  const index = await readLocalIndex()
  index.documents.unshift(document)
  index.chunks.push(...chunks)
  await writeLocalIndex(index)
}

export async function deleteDocument(id: string) {
  const db = await tryDatabase()
  if (db) {
    try {
      const [documentResult] = await Promise.all([
        db.collection('documents').deleteOne({ id }),
        db.collection('documentChunks').deleteMany({ docId: id }),
      ])
      if (documentResult.deletedCount > 0) return true
    } catch (error: any) {
      console.warn('[documents] MongoDB delete failed, using local file:', error?.message)
    }
  }

  const index = await readLocalIndex()
  const before = index.documents.length
  index.documents = index.documents.filter((doc) => doc.id !== id)
  index.chunks = index.chunks.filter((chunk) => chunk.docId !== id)
  await writeLocalIndex(index)
  return index.documents.length < before
}

export async function updateDocument(id: string, action: string) {
  const db = await tryDatabase()
  if (db) {
    try {
      const documents = db.collection<StoredDocument>('documents')
      const document = await documents.findOne({ id }, { projection: { _id: 0 } })
      if (document) {
        if (action === 'toggle-focus') {
          const isFocused = !document.isFocused
          await documents.updateOne({ id }, { $set: { isFocused } })
          return { isFocused }
        }
        if (action === 'reindex') {
          await documents.updateOne({ id }, { $set: { extractionStatus: 'completed' } })
          return { isFocused: document.isFocused }
        }
        return undefined
      }
    } catch (error: any) {
      console.warn('[documents] MongoDB update failed, using local file:', error?.message)
    }
  }

  const index = await readLocalIndex()
  const document = index.documents.find((doc) => doc.id === id)
  if (!document) return null

  if (action === 'toggle-focus') {
    document.isFocused = !document.isFocused
    await writeLocalIndex(index)
    return { isFocused: document.isFocused }
  }
  if (action === 'reindex') {
    document.extractionStatus = 'completed'
    await writeLocalIndex(index)
    return { isFocused: document.isFocused }
  }
  return undefined
}
