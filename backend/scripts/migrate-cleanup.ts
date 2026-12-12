const { Pool } = require('pg');
require('dotenv').config({ path: '../.env' });
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('[Migration] Deleting specified test registrations: REG-ETIMS27-6228, 7767, 8736...');
    await client.query(`DELETE FROM registrations WHERE id IN ('REG-ETIMS27-6228', 'REG-ETIMS27-7767', 'REG-ETIMS27-8736')`);

    console.log('[Migration] Renumbering REG-ETIMS27-7243 to REG-ETIMS27-0001...');
    await client.query(`UPDATE registrations SET id = 'REG-ETIMS27-0001' WHERE id = 'REG-ETIMS27-7243'`);

    await client.query('COMMIT');
    console.log('[Migration] Completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Migration Error]:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
