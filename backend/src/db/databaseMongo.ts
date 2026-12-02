import { MongoClient, ServerApiVersion } from 'mongodb';
import { ENV } from '../config/env';
import { seedMongoDatabase } from './seedMongo';

let client: MongoClient | null = null;
let dbInstance: any = null;
let isConnecting = false;
let connectPromise: Promise<any> | null = null;

export async function connectDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    const uri = ENV.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is not defined.');
    }

    console.log(`[DB] Connecting to MongoDB Atlas (URI length: ${uri.length})...`);

    client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      connectTimeoutMS: 10000,
      socketTimeoutMS: 10000,
      maxPoolSize: 10
    });

    await client.connect();
    dbInstance = client.db(ENV.DB_NAME || 'etims2027');

    console.log(`[DB] Connected successfully to MongoDB Atlas!`);

    try {
      await seedMongoDatabase(dbInstance);
    } catch (seedErr) {
      console.error('[DB] Seeding warning:', seedErr);
    }

    return dbInstance;
  })().catch(err => {
    connectPromise = null;
    throw err;
  });

  return connectPromise;
}

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return dbInstance;
}

export async function ensureDatabase() {
  if (!dbInstance) {
    await connectDatabase();
  }
  return getDb();
}
