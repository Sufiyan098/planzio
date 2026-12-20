import { MongoClient } from 'mongodb'

const globalForMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>
}

export async function getDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is not configured; using local storage instead')
  }

  // Placeholder credentials cannot connect - fail fast instead of waiting on a timeout.
  if (/YOUR_NEW_PASSWORD_HERE|your[_-]?password/i.test(uri)) {
    throw new Error('MONGODB_URI still contains placeholder credentials')
  }

  if (!globalForMongo.mongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
    globalForMongo.mongoClientPromise = client.connect()
  }

  try {
    const client = await globalForMongo.mongoClientPromise
    return client.db(process.env.MONGODB_DB || 'planify')
  } catch (error) {
    // Allow a retry on the next request instead of caching a rejected promise.
    globalForMongo.mongoClientPromise = undefined
    throw error
  }
}
