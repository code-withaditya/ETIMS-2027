import { pool } from '../src/db/databasePg';

async function main() {
  console.log('[Migration: Receipts & Views] Starting...');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 0. Ensure base tables have all columns expected by views and code
    await client.query(`
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS hidden_reason TEXT;
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS hidden_at TEXT;
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_number TEXT;
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_issued_at TEXT;
      ALTER TABLE registrations ADD COLUMN IF NOT EXISTS paid_at TEXT;
    `);

    // 1. Ensure registrations_visible view exists
    await client.query(`
      CREATE OR REPLACE VIEW registrations_visible AS
      SELECT * FROM registrations WHERE is_hidden = false OR is_hidden IS NULL;

      CREATE OR REPLACE VIEW papers_visible AS
      SELECT * FROM papers WHERE is_hidden = false OR is_hidden IS NULL;
    `);
    console.log('[Migration] Checked / created visible views.');

    // 2. Backfill receipt numbers for verified/paid/success registrations lacking one, ordered by verification date
    const res = await client.query(`
      SELECT id, delegate_id, paid_at, updated_at, created_at, receipt_number
      FROM registrations
      WHERE payment_status IN ('VERIFIED', 'PAID', 'SUCCESS')
        AND (receipt_number IS NULL OR receipt_number = '' OR receipt_number LIKE 'INV-%')
      ORDER BY COALESCE(paid_at, updated_at, created_at) ASC
    `);

    console.log(`[Migration] Found ${res.rows.length} verified registration(s) needing official receipt numbers.`);

    // Find current max serial number if any
    const maxRes = await client.query(`
      SELECT receipt_number FROM registrations
      WHERE receipt_number LIKE 'ETIMS27/REC/%'
    `);
    
    let maxSeq = 0;
    for (const row of maxRes.rows) {
      const parts = String(row.receipt_number).split('/');
      const num = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }

    for (const row of res.rows) {
      maxSeq++;
      const padded = String(maxSeq).padStart(4, '0');
      const serial = `ETIMS27/REC/${padded}`;
      const issuedAt = row.paid_at || row.updated_at || new Date().toISOString();
      await client.query(
        `UPDATE registrations SET receipt_number = $1, receipt_issued_at = $2 WHERE id = $3`,
        [serial, issuedAt, row.id]
      );
      console.log(`[Migration] Assigned ${serial} to registration ${row.id}`);
    }

    await client.query('COMMIT');
    console.log('[Migration: Receipts & Views] Completed successfully.');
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
