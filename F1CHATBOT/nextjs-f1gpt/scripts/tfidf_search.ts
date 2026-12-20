import fs from "fs/promises"
import path from "path"

interface CorpusDocument {
  content?: string;
  text?: string;
  source?: string;
  chunkIndex?: number;
}

interface TfIdfResult {
  vectors: Record<number, Record<string, number>>;
  idf: Record<string, number>;
  vocab: Set<string>;
}

const CORPUS_PATH = path.join(process.cwd(), "data", "f1_chunks.json")

const tokenize = (text: string): string[] => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
}

const buildTfIdf = (docs: string[]): TfIdfResult => {
  const tf: Record<number, Record<string, number>> = {}
  const df: Record<string, number> = {}
  const vocab = new Set<string>()

  docs.forEach((doc, idx) => {
    const tokens = tokenize(doc)
    tf[idx] = {}
    tokens.forEach((t) => {
      vocab.add(t)
      tf[idx][t] = (tf[idx][t] || 0) + 1
    })
    // count df
    const seen = new Set<string>()
    tokens.forEach(t => seen.add(t))
    for (const t of seen) df[t] = (df[t] || 0) + 1
  })

  const idf: Record<string, number> = {}
  const N = docs.length || 1
  for (const term of Object.keys(df)) {
    idf[term] = Math.log(1 + N / df[term])
  }

  // build tf-idf vectors (sparse maps)
  const vectors: Record<number, Record<string, number>> = {}
  for (const idxStr of Object.keys(tf)) {
    const idx = Number(idxStr)
    vectors[idx] = {}
    for (const [term, count] of Object.entries(tf[idx])) {
      vectors[idx][term] = (count) * (idf[term] || 0)
    }
  }

  return { vectors, idf, vocab }
}

const dot = (a: Record<string, number>, b: Record<string, number>) => {
  let s = 0
  for (const k of Object.keys(a)) {
    if (b[k]) s += a[k] * b[k]
  }
  return s
}

const norm = (a: Record<string, number>) => {
  let s = 0
  for (const v of Object.values(a)) s += v * v
  return Math.sqrt(s)
}

const toVector = (tokens: string[], idf: Record<string, number>) => {
  const tf: Record<string, number> = {}
  tokens.forEach(t => tf[t] = (tf[t] || 0) + 1)
  const vec: Record<string, number> = {}
  for (const [term, cnt] of Object.entries(tf)) vec[term] = cnt * (idf[term] || 0)
  return vec
}

const run = async () => {
  const args = process.argv.slice(2)
  if (args.length === 0) {
    console.log("Usage: pnpm tfidf 'your query here'  (or: npm run tfidf -- 'your query')")
    process.exit(1)
  }
  const query = args.join(" ")
  const topK = 5

  let corpus: CorpusDocument[] = []
  try {
    const raw = await fs.readFile(CORPUS_PATH, "utf8")
    corpus = JSON.parse(raw)
    if (!Array.isArray(corpus)) corpus = []
  } catch (e) {
    console.error("Could not read corpus file at", CORPUS_PATH)
    process.exit(1)
  }

  const docs = corpus.map(d => d.content || d.text || "")
  if (docs.length === 0) {
    console.log("No documents in local corpus. Run the seed script first to build data.")
    process.exit(0)
  }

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

  const results = scores.slice(0, topK).map(s => ({
    score: s.score,
    source: corpus[s.idx].source,
    chunkIndex: corpus[s.idx].chunkIndex,
    text: docs[s.idx].slice(0, 400)
  }))

  console.log(`\nTop ${topK} results for: "${query}"\n`)
  results.forEach((r, i) => {
    console.log(`Result ${i + 1} — score=${r.score.toFixed(4)} — ${r.source} [chunk ${r.chunkIndex}]`)
    console.log(r.text)
    console.log("---\n")
  })
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})

