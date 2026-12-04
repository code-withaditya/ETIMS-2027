import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { ENV } from '../config/env';
import { seedDatabase } from './seed';

const dbDir = path.dirname(ENV.DATABASE_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(ENV.DATABASE_PATH);

db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

export function initDatabase() {
  console.log(`[DB] Initializing SQLite database at: ${ENV.DATABASE_PATH}`);

  const schema = `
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

    CREATE TABLE IF NOT EXISTS delegate_profiles (
      delegate_id TEXT PRIMARY KEY,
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
      updated_at TEXT NOT NULL,
      FOREIGN KEY (delegate_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS otps (
      identifier TEXT PRIMARY KEY,
      otp_code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS papers (
      id TEXT PRIMARY KEY,
      delegate_id TEXT NOT NULL,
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
      updated_at TEXT NOT NULL,
      FOREIGN KEY (delegate_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS paper_authors (
      id TEXT PRIMARY KEY,
      paper_id TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      affiliation TEXT NOT NULL,
      is_corresponding INTEGER DEFAULT 0,
      is_presenting INTEGER DEFAULT 0,
      author_order INTEGER NOT NULL,
      FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      delegate_id TEXT NOT NULL,
      category_code TEXT NOT NULL,
      category_name TEXT NOT NULL,
      is_early_bird INTEGER DEFAULT 1,
      base_fee INTEGER NOT NULL,
      amount_paid INTEGER NOT NULL,
      payment_status TEXT NOT NULL,
      payment_mode TEXT,
      phonepe_txn_id TEXT,
      bank_ref_no TEXT,
      payment_screenshot TEXT,
      paid_at TEXT,
      receipt_number TEXT,
      qr_payload TEXT,
      is_checked_in INTEGER DEFAULT 0,
      checkin_timestamp TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (delegate_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS checkin_logs (
      id TEXT PRIMARY KEY,
      registration_id TEXT NOT NULL,
      scanned_by TEXT NOT NULL,
      scanned_at TEXT NOT NULL,
      status TEXT NOT NULL,
      raw_payload TEXT NOT NULL,
      FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
    );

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

    CREATE TABLE IF NOT EXISTS fee_structures (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      early_inr INTEGER NOT NULL,
      regular_inr INTEGER NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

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
  `;

  db.exec(schema);
  console.log('[DB] SQLite tables successfully initialized.');
  seedDatabase();
}
