import { Pool } from 'pg';
import { ENV } from '../config/env';
import { seedPostgresDatabase } from './seedPg';

export const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl: ENV.NODE_ENV === 'production' || ENV.DATABASE_URL?.includes('neon.tech') || ENV.DATABASE_URL?.includes('supabase.co')
    ? { rejectUnauthorized: false }
    : undefined,
});

export async function initDatabase() {
  console.log(`[DB] Connecting to PostgreSQL database...`);

  const schema = `
    -- Users (Staff and Delegates)
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      mobile TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      is_verified INTEGER DEFAULT 0,
      totp_secret TEXT,
      totp_temp_secret TEXT,
      totp_enabled INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Delegate Profiles
    CREATE TABLE IF NOT EXISTS delegate_profiles (
      delegate_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      delegate_type TEXT NOT NULL,
      institution TEXT NOT NULL,
      department TEXT,
      designation TEXT,
      id_card_number TEXT,
      year_of_study TEXT,
      address TEXT,
      city TEXT,
      state TEXT,
      pincode TEXT,
      gender TEXT,
      dietary_preference TEXT,
      is_complete INTEGER DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- OTP verification table
    CREATE TABLE IF NOT EXISTS otps (
      identifier TEXT PRIMARY KEY,
      otp_code TEXT NOT NULL,
      expires_at BIGINT NOT NULL,
      attempts INTEGER DEFAULT 0
    );

    -- Papers
    CREATE TABLE IF NOT EXISTS papers (
      id TEXT PRIMARY KEY,
      delegate_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT NOT NULL,
      track_name TEXT NOT NULL,
      title TEXT NOT NULL,
      abstract TEXT NOT NULL,
      keywords TEXT NOT NULL,
      file_name TEXT,
      file_path TEXT,
      file_size INTEGER,
      status TEXT NOT NULL,
      screening_notes TEXT,
      similarity_score REAL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Paper Co-Authors
    CREATE TABLE IF NOT EXISTS paper_authors (
      id TEXT PRIMARY KEY,
      paper_id TEXT NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      affiliation TEXT NOT NULL,
      is_corresponding INTEGER DEFAULT 0,
      is_presenting INTEGER DEFAULT 0,
      author_order INTEGER NOT NULL
    );

    -- Registrations and Payments
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      delegate_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_code TEXT NOT NULL,
      category_name TEXT NOT NULL,
      is_early_bird INTEGER DEFAULT 1,
      base_fee INTEGER NOT NULL,
      amount_paid INTEGER NOT NULL,
      payment_status TEXT NOT NULL,
      payment_mode TEXT,
      phonepe_txn_id TEXT,
      bank_ref_no TEXT,
      paid_at TEXT,
      receipt_number TEXT,
      qr_payload TEXT,
      is_checked_in INTEGER DEFAULT 0,
      checkin_timestamp TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- Check-in Logs
    CREATE TABLE IF NOT EXISTS checkin_logs (
      id TEXT PRIMARY KEY,
      registration_id TEXT NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
      scanned_by TEXT NOT NULL,
      scanned_at TEXT NOT NULL,
      status TEXT NOT NULL,
      raw_payload TEXT NOT NULL
    );

    -- Announcements
    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      is_ticker INTEGER DEFAULT 0,
      is_emergency INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    -- Milestones
    CREATE TABLE IF NOT EXISTS milestones (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      date_formatted TEXT NOT NULL,
      iso_date TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      is_conference INTEGER DEFAULT 0,
      sort_order INTEGER NOT NULL
    );

    -- Fee Structures
    CREATE TABLE IF NOT EXISTS fee_structures (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      early_inr INTEGER NOT NULL,
      regular_inr INTEGER NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    -- Audit Logs
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      role TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT
    );

    -- Performance Indexes
    CREATE INDEX IF NOT EXISTS idx_papers_delegate ON papers(delegate_id);
    CREATE INDEX IF NOT EXISTS idx_papers_track ON papers(track_id);
    CREATE INDEX IF NOT EXISTS idx_papers_status ON papers(status);
    CREATE INDEX IF NOT EXISTS idx_registrations_delegate ON registrations(delegate_id);
    CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(payment_status);
    CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
  `;

  try {
    const client = await pool.connect();
    await client.query(schema);
    client.release();
    console.log('[DB] PostgreSQL tables and indexes successfully initialized.');
    await seedPostgresDatabase(pool);

    // Initialize Email Center tables
    const { createEmailTables } = await import('./emailDb');
    await createEmailTables(pool);
  } catch (error) {
    console.error('[DB] Error initializing PostgreSQL database:', error);
  }
}
