const { Pool } = require('pg');
require('dotenv').config({ path: '../backend/.env' });
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('[Clear Test Data] Clearing participant accounts, profiles, registrations, and related test records...');

    // Delete related records safely in order of foreign key dependencies
    await client.query(`DELETE FROM issued_certificates`);
    await client.query(`DELETE FROM checkin_logs`);
    await client.query(`DELETE FROM blocked_attempts`);
    await client.query(`DELETE FROM email_logs`);
    await client.query(`DELETE FROM otps`);
    await client.query(`DELETE FROM paper_authors`);
    await client.query(`DELETE FROM papers`);
    await client.query(`DELETE FROM registrations`);
    await client.query(`DELETE FROM delegate_profiles`);
    
    // Delete non-staff users (i.e. role = 'DELEGATE')
    await client.query(`DELETE FROM users WHERE UPPER(role) = 'DELEGATE'`);

    await client.query('COMMIT');
    console.log('[Clear Test Data] Completed successfully. All participant test data cleared. Staff, admins, and volunteers preserved.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Clear Test Data Error]:', err);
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
