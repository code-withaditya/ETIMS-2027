import { pool as db } from '../src/db/databasePg';
import crypto from 'crypto';
import { createQrPassPayload } from '../src/utils/qrChecksum';

async function replaceSerialIds() {
  const client = await db.connect();
  try {
    console.log('[Migration] Starting serial ID replacement transaction...');
    await client.query('BEGIN');

    // 1. Replace serial participant codes in delegate_profiles (e.g. ETIMS27-P-0001 -> ETIMS27-P-7KQ9M2XA)
    const profilesRes = await client.query("SELECT delegate_id, participant_code FROM delegate_profiles WHERE participant_code LIKE 'ETIMS27-P-%'");
    console.log(`[Migration] Found ${profilesRes.rows.length} participant codes to randomize.`);
    const oldToNewParticipants: { oldId: string; newId: string }[] = [];

    for (const row of profilesRes.rows) {
      const oldCode = row.participant_code;
      const newCode = `ETIMS27-P-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await client.query('UPDATE delegate_profiles SET participant_code = $1 WHERE delegate_id = $2', [newCode, row.delegate_id]);
      oldToNewParticipants.push({ oldId: oldCode, newId: newCode });
    }

    // 2. Replace serial registration IDs in registrations & update linked checkin_logs, issued_certificates, and qr_payload
    const regsRes = await client.query("SELECT id, qr_payload FROM registrations WHERE id LIKE 'REG-ETIMS27-%'");
    console.log(`[Migration] Found ${regsRes.rows.length} registration IDs to randomize.`);
    const oldToNewRegistrations: { oldId: string; newId: string }[] = [];

    for (const row of regsRes.rows) {
      const oldId = row.id;
      if (oldId.length === 16 && !/[0]{3,}/.test(oldId)) continue;
      const newId = `REG-ETIMS27-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const newQrPayload = createQrPassPayload(newId, 'navy', 'v1');
      
      // Update foreign keys and primary keys in transaction
      await client.query('UPDATE checkin_logs SET registration_id = $1 WHERE registration_id = $2', [newId, oldId]);
      await client.query('UPDATE issued_certificates SET reference_id = $1 WHERE reference_id = $2', [newId, oldId]);
      await client.query('UPDATE registrations SET id = $1, qr_payload = $2 WHERE id = $3', [newId, newQrPayload, oldId]);
      
      oldToNewRegistrations.push({ oldId, newId });
    }

    // 3. Replace serial paper IDs (e.g. ETIMS27-CS-001 -> ETIMS27-CS-7KQ9M2XA)
    const papersRes = await client.query("SELECT id FROM papers WHERE id LIKE 'ETIMS27-%'");
    console.log(`[Migration] Found ${papersRes.rows.length} paper IDs to check/randomize.`);
    const oldToNewPapers: { oldId: string; newId: string }[] = [];

    for (const row of papersRes.rows) {
      const oldId = row.id;
      if (oldId.length > 15 && !/[0]{2,}/.test(oldId)) continue;
      const parts = oldId.split('-');
      const track = parts[1] || 'GEN';
      const newId = `ETIMS27-${track}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      await client.query('UPDATE paper_authors SET paper_id = $1 WHERE paper_id = $2', [newId, oldId]);
      await client.query('UPDATE papers SET id = $1 WHERE id = $2', [newId, oldId]);

      oldToNewPapers.push({ oldId, newId });
    }

    await client.query('COMMIT');
    console.log('[Migration] All serial IDs successfully replaced with cryptographically secure random identifiers!');
    console.log('--- OLD TO NEW PARTICIPANT CODES ---');
    console.table(oldToNewParticipants);
    console.log('--- OLD TO NEW REGISTRATION IDS ---');
    console.table(oldToNewRegistrations);
    console.log('--- OLD TO NEW PAPER IDS ---');
    console.table(oldToNewPapers);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Migration Error] Transaction rolled back:', err);
    throw err;
  } finally {
    client.release();
    process.exit(0);
  }
}

replaceSerialIds();
