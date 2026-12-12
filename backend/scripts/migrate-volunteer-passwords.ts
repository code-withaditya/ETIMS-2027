import bcrypt from 'bcryptjs';
import { pool } from '../src/db/databasePg';

async function main() {
  console.log('[Volunteer Password Migration] Checking for non-bcrypt passwords...');
  const res = await pool.query(
    `SELECT id, email, password FROM volunteers WHERE password IS NOT NULL AND password NOT LIKE '$2%'`
  );

  console.log(`[Volunteer Password Migration] Found ${res.rows.length} row(s) to hash.`);
  let migrated = 0;

  for (const row of res.rows) {
    const plain = String(row.password || '');
    if (!plain) continue;
    const hash = bcrypt.hashSync(plain, 10);
    await pool.query(
      `UPDATE volunteers SET password = $1, updated_at = $2 WHERE id = $3`,
      [hash, new Date().toISOString(), row.id]
    );
    migrated++;
  }

  console.log(`[Volunteer Password Migration] Completed. Migrated ${migrated} volunteer password(s) to bcrypt.`);
  await pool.end();
}

main().catch(async (err) => {
  console.error('[Volunteer Password Migration Error]:', err);
  await pool.end().catch(() => {});
  process.exit(1);
});
