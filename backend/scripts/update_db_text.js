const { Pool } = require('pg');
require('dotenv').config({ path: '../.env' });
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function run() {
  const val = JSON.stringify({
    isEnabled: true,
    contentType: 'text',
    title: 'Official Conference Notification and Guidelines',
    bodyText: 'All registered participants and authors are requested to complete their full paper camera-ready submissions by 20 June 2027. Physical reporting at NSIT Bihta campus is mandatory for presentation sessions.',
    updatedAt: '2026-12-12T10:10:27.957Z'
  });
  await pool.query('UPDATE site_settings SET value_json = $1 WHERE key = $2', [val, 'landing_notice']);

  const val2 = JSON.stringify([{
    isEnabled: true,
    contentType: 'text',
    title: 'Official Conference Notification and Guidelines',
    bodyText: 'All registered participants and authors are requested to complete their full paper camera-ready submissions by 20 June 2027. Physical reporting at NSIT Bihta campus is mandatory for presentation sessions.',
    updatedAt: '2026-12-12T10:10:27.957Z',
    id: 'NOT-5653'
  }]);
  await pool.query('UPDATE site_settings SET value_json = $1 WHERE key = $2', [val2, 'notice_history']);

  console.log('Successfully updated landing_notice and notice_history');
  await pool.end();
}

run().catch(console.error);
