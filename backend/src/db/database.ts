import { pool } from './databasePg';
import { seedPostgresDatabase } from './seedPg';

export const db = pool as any;

export async function initDatabase() {
  const { initDatabase: initPg } = await import('./databasePg');
  await initPg();
}
