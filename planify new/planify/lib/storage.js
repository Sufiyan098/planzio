import fs from 'fs/promises'
import path from 'path'
import { ObjectId } from 'mongodb'
import { getDatabase } from './mongodb'

// Vercel functions can only write to /tmp (ephemeral). Locally we use data/.
const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'planify')
  : path.join(process.cwd(), 'data')

const LOCAL_DB_PATH = path.join(DATA_DIR, 'planners.local.json')

async function readLocalPlanners() {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeLocalPlanners(planners) {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true })
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(planners, null, 2), 'utf8')
}

// MongoDB is optional: if it is not configured or unreachable we fall back to
// a local JSON file so the planner keeps working offline.
async function tryDatabase() {
  try {
    return await getDatabase()
  } catch (error) {
    console.warn('[storage] MongoDB unavailable, using local file storage:', error.message)
    return null
  }
}

export async function savePlanner(userId, formData, generatedPlan) {
  const planner = {
    userId: userId || 'anonymous',
    formData,
    generatedPlan,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const db = await tryDatabase()
  if (db) {
    try {
      const result = await db.collection('planners').insertOne(planner)
      return result.insertedId.toString()
    } catch (error) {
      console.warn('[storage] MongoDB insert failed, using local file:', error.message)
    }
  }

  const planners = await readLocalPlanners()
  const id = `local_${Date.now()}`
  planners.push({ _id: id, ...planner })
  await writeLocalPlanners(planners)
  return id
}

export async function fetchLatestPlanner() {
  const db = await tryDatabase()
  if (db) {
    try {
      const latest = await db
        .collection('planners')
        .findOne({}, { sort: { createdAt: -1 } })
      if (latest) return latest
    } catch (error) {
      console.warn('[storage] MongoDB read failed, using local file:', error.message)
    }
  }

  const planners = await readLocalPlanners()
  return planners.length ? planners[planners.length - 1] : null
}

export async function fetchPlannerById(id) {
  const db = await tryDatabase()
  if (db) {
    try {
      const planners = db.collection('planners')
      const byStringId = await planners.findOne({ _id: id })
      if (byStringId) return byStringId
      if (ObjectId.isValid(id)) {
        const byObjectId = await planners.findOne({ _id: new ObjectId(id) })
        if (byObjectId) return byObjectId
      }
    } catch (error) {
      console.warn('[storage] MongoDB lookup failed, using local file:', error.message)
    }
  }

  const local = await readLocalPlanners()
  return local.find((planner) => planner._id === id) || null
}
