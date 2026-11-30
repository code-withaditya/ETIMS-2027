import { MongoClient, Db } from 'mongodb';
import { ENV } from '../config/env';
import { seedMongoDatabase } from './seedMongo';

let client: MongoClient | null = null;
let dbInstance: Db | null = null;

export async function connectDatabase(): Promise<Db> {
  if (dbInstance) {
    return dbInstance;
  }

  const uri = ENV.MONGODB_URI;
  console.log(`[DB] Connecting to MongoDB Atlas...`);

  client = new MongoClient(uri);
  await client.connect();
  dbInstance = client.db(ENV.DB_NAME);

  console.log(`[DB] Connected successfully to MongoDB Atlas database: ${ENV.DB_NAME}`);

  // Initialize collections & indexes / seed default data
  await seedMongoDatabase(dbInstance);

  return dbInstance;
}

export function getDb(): Db {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return dbInstance;
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
    console.log('[DB] MongoDB connection closed.');
  }
}
