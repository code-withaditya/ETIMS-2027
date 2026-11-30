import { MongoClient, ServerApiVersion } from 'mongodb';
import { ENV } from '../config/env';
import { seedMongoDatabase } from './seedMongo';

let client: MongoClient | null = null;
let dbInstance: any = null;

export async function connectDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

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
    }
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
}

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return dbInstance;
}
