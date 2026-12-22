import { Pool, PoolClient, PoolConfig } from 'pg';
import { ENV } from '../config/env';
import { seedPostgresDatabase } from './seedPg';

const needsSsl =
  ENV.NODE_ENV === 'production' ||
  Boolean(process.env.VERCEL) ||
  ENV.DATABASE_URL.includes('neon.tech') ||
  ENV.DATABASE_URL.includes('supabase') ||
  ENV.DATABASE_URL.includes('sslmode=require');

// pg currently treats these modes as verify-full. Saying so explicitly keeps the same behaviour
// and avoids the library's security warning.
const connectionString = ENV.DATABASE_URL.replace(
  /([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/,
  '$1verify-full'
);

export const pool = new Pool({
  connectionString,
  ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
  max: Number(process.env.DB_POOL_MAX) || (process.env.VERCEL ? 6 : 10),
  idleTimeoutMillis: Number(process.env.DB_IDLE_TIMEOUT_MS) || 30000,
  connectionTimeoutMillis: Number(process.env.DB_CONNECT_TIMEOUT_MS) || 10000,
  // Runs once per new connection, and finishes before the connection is handed out.
  verify: (client: PoolClient, done: (err?: Error) => void) => {
    client.query('SET search_path TO public', (err) => done(err));
  },
} as PoolConfig);

let initPromise: Promise<void> | null = null;

export async function initDatabase(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const client = await pool.connect();
    try {
      // Check cached schema version in site_settings to avoid full migration on every serverless cold start
      const verRes = await client.query("SELECT value_json FROM site_settings WHERE key = 'schema_version'").catch(() => ({ rows: [] }));
      const currentVer = verRes.rows[0]?.value_json ? JSON.parse(verRes.rows[0].value_json)?.version : 0;
      if (currentVer >= 5) {
        console.log('[DB] Schema version 5 is up to date. Skipping full table initialization.');
        return;
      }

      const steps = [
        {
          name: 'Create base tables (users, delegate_profiles, otps, papers, paper_authors, registrations, checkin_logs, announcements, milestones, fee_structures, audit_logs, site_settings, sponsors, volunteers, issued_certificates, rate_limits, blocked_attempts, email_broadcasts, delegate_inquiries, email_logs)',
          sql: `
             CREATE TABLE IF NOT EXISTS users (
              id TEXT PRIMARY KEY,
              email TEXT UNIQUE NOT NULL,
              mobile TEXT UNIQUE,
              password_hash TEXT NOT NULL,
              role TEXT NOT NULL,
              name TEXT NOT NULL,
              is_verified INTEGER DEFAULT 0,
              is_hidden BOOLEAN DEFAULT false,
              allowed_routes_json TEXT,
              totp_secret TEXT,
              totp_temp_secret TEXT,
              totp_enabled INTEGER DEFAULT 0,
              must_change_password INTEGER DEFAULT 0,
              login_failed_count INTEGER DEFAULT 0,
              locked_until BIGINT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS delegate_profiles (
              delegate_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
              participant_code TEXT UNIQUE,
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
              country TEXT DEFAULT 'India',
              pincode TEXT,
              gender TEXT,
              dietary_preference TEXT,
              fee_category_code TEXT,
              profile_json TEXT,
              is_complete INTEGER DEFAULT 1,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS otps (
              identifier TEXT PRIMARY KEY,
              otp_code TEXT NOT NULL,
              expires_at BIGINT NOT NULL,
              attempts INTEGER DEFAULT 0
            );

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
              is_hidden BOOLEAN DEFAULT false,
              hidden_reason TEXT,
              hidden_at TEXT,
              idempotency_key TEXT,
              title_hash TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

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

            CREATE TABLE IF NOT EXISTS paper_files (
              paper_id TEXT PRIMARY KEY REFERENCES papers(id) ON DELETE CASCADE,
              file_name TEXT NOT NULL,
              content_type TEXT NOT NULL,
              file_size INTEGER NOT NULL,
              file_data BYTEA NOT NULL,
              created_at TEXT NOT NULL
            );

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
              receipt_number TEXT UNIQUE,
              receipt_issued_at TEXT,
              qr_payload TEXT,
              payment_screenshot TEXT,
              verification_note TEXT,
              verified_by TEXT,
              is_checked_in INTEGER DEFAULT 0,
              checkin_timestamp TEXT,
              idempotency_key TEXT,
              utr_normalized TEXT,
              is_hidden BOOLEAN DEFAULT false,
              hidden_reason TEXT,
              hidden_at TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_early_bird INTEGER DEFAULT 1;

            CREATE TABLE IF NOT EXISTS checkin_logs (
              id TEXT PRIMARY KEY,
              registration_id TEXT NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
              scanned_by TEXT NOT NULL,
              scanned_at TEXT NOT NULL,
              status TEXT NOT NULL,
              raw_payload TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS meal_logs (
              id TEXT PRIMARY KEY,
              delegate_id TEXT NOT NULL,
              participant_name TEXT NOT NULL,
              meal_slot TEXT NOT NULL,
              meal_preference TEXT NOT NULL,
              scanned_by TEXT NOT NULL,
              scanned_at TEXT NOT NULL,
              status TEXT NOT NULL,
              raw_payload TEXT NOT NULL
            );

             CREATE TABLE IF NOT EXISTS announcements (
               id TEXT PRIMARY KEY,
               title TEXT NOT NULL,
               content TEXT NOT NULL,
               category TEXT NOT NULL,
               date TEXT NOT NULL,
               is_ticker INTEGER DEFAULT 0,
               is_emergency INTEGER DEFAULT 0,
               show_on_home BOOLEAN NOT NULL DEFAULT false,
               created_at TEXT NOT NULL
             );
             ALTER TABLE announcements ADD COLUMN IF NOT EXISTS show_on_home BOOLEAN NOT NULL DEFAULT false;

            CREATE TABLE IF NOT EXISTS milestones (
              id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              date TEXT NOT NULL,
              date_formatted TEXT NOT NULL,
              iso_date TEXT NOT NULL,
              type TEXT NOT NULL,
              description TEXT NOT NULL,
              is_conference INTEGER DEFAULT 0,
              sort_order INTEGER NOT NULL,
              is_hidden BOOLEAN DEFAULT false,
              hidden_reason TEXT,
              hidden_at TEXT
            );

            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS hidden_reason TEXT;
            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS hidden_at TEXT;

            ALTER TABLE users ADD COLUMN IF NOT EXISTS allowed_routes_json TEXT;
            CREATE UNIQUE INDEX IF NOT EXISTS idx_milestones_id_unique ON milestones(id) WHERE is_hidden = false;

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

            CREATE TABLE IF NOT EXISTS site_settings (
              key TEXT PRIMARY KEY,
              value_json TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sponsors (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              tier TEXT,
              logo_url TEXT,
              website_url TEXT,
              display_order INTEGER DEFAULT 1,
              is_active INTEGER DEFAULT 1,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteers (
              id TEXT PRIMARY KEY,
              full_name TEXT NOT NULL,
              email TEXT UNIQUE NOT NULL,
              mobile TEXT NOT NULL,
              roll_number TEXT NOT NULL,
              photo_url TEXT,
              course TEXT NOT NULL,
              branch TEXT NOT NULL,
              session TEXT,
              section TEXT,
              status TEXT NOT NULL,
              assigned_permissions_json TEXT,
              password TEXT NOT NULL,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS issued_certificates (
              id TEXT PRIMARY KEY,
              recipient_name TEXT NOT NULL,
              recipient_email TEXT,
              category TEXT NOT NULL,
              institution TEXT NOT NULL,
              reference_id TEXT,
              issue_date TEXT NOT NULL,
              verification_hash TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS rate_limits (
              id TEXT PRIMARY KEY,
              key TEXT NOT NULL,
              window_start BIGINT NOT NULL,
              count INTEGER DEFAULT 0,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS blocked_attempts (
              id TEXT PRIMARY KEY,
              delegate_id TEXT NOT NULL,
              attempt_type TEXT NOT NULL,
              idempotency_key TEXT,
              utr_normalized TEXT,
              title_hash TEXT,
              reason TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS email_broadcasts (
              id TEXT PRIMARY KEY,
              subject TEXT NOT NULL,
              message_body TEXT NOT NULL,
              recipient_filter TEXT NOT NULL,
              recipient_count INTEGER NOT NULL,
              sender_name TEXT NOT NULL,
              attachment_name TEXT,
              attachment_url TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS delegate_inquiries (
              id TEXT PRIMARY KEY,
              delegate_id TEXT,
              sender_name TEXT NOT NULL,
              sender_email TEXT NOT NULL,
              subject TEXT NOT NULL,
              message TEXT NOT NULL,
              source TEXT NOT NULL,
              status TEXT NOT NULL,
              created_at TEXT NOT NULL,
              reply_message TEXT,
              replied_at TEXT,
              replied_by TEXT
            );

            CREATE TABLE IF NOT EXISTS email_logs (
              id TEXT PRIMARY KEY,
              type TEXT NOT NULL,
              recipient TEXT NOT NULL,
              subject TEXT,
              status TEXT NOT NULL,
              error TEXT,
              metadata_json TEXT,
              message_id TEXT,
              dedupe_key TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_helpdesk (
              id TEXT PRIMARY KEY,
              participant_query TEXT NOT NULL,
              participant_name TEXT NOT NULL,
              category TEXT,
              status TEXT DEFAULT 'OPEN',
              answered_by TEXT,
              answer_note TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_sessions (
              id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              hall TEXT NOT NULL,
              timing TEXT NOT NULL,
              status TEXT DEFAULT 'SCHEDULED',
              problem_report TEXT,
              updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_avit (
              id TEXT PRIMARY KEY,
              hall TEXT NOT NULL,
              issue_desc TEXT NOT NULL,
              status TEXT DEFAULT 'PENDING',
              assigned_volunteer TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_hospitality (
              id TEXT PRIMARY KEY,
              guest_name TEXT NOT NULL,
              affiliation TEXT NOT NULL,
              arrival_time TEXT NOT NULL,
              is_received INTEGER DEFAULT 0,
              received_by TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_photos (
              id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              session_tag TEXT NOT NULL,
              photo_url TEXT NOT NULL,
              status TEXT DEFAULT 'PENDING_APPROVAL',
              uploaded_by TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_notices (
              id TEXT PRIMARY KEY,
              title TEXT NOT NULL,
              message TEXT NOT NULL,
              target_duty TEXT DEFAULT 'ALL',
              is_urgent INTEGER DEFAULT 0,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_sos (
              id TEXT PRIMARY KEY,
              location TEXT NOT NULL,
              message TEXT NOT NULL,
              raised_by TEXT NOT NULL,
              status TEXT DEFAULT 'ACTIVE',
              accepted_by TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_queries (
              id TEXT PRIMARY KEY,
              volunteer_id TEXT NOT NULL,
              volunteer_name TEXT NOT NULL,
              query_text TEXT NOT NULL,
              status TEXT DEFAULT 'OPEN',
              admin_reply TEXT,
              replied_at TEXT,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS volunteer_extras (
              id TEXT PRIMARY KEY,
              volunteer_id TEXT NOT NULL,
              item_type TEXT NOT NULL,
              details_json TEXT NOT NULL,
              created_at TEXT NOT NULL
            );
          `
        },
        {
          name: 'Add all required columns across tables (ALTER TABLE ... ADD COLUMN IF NOT EXISTS)',
          sql: `
            ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER DEFAULT 1;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified INTEGER DEFAULT 0;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password INTEGER DEFAULT 0;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS login_failed_count INTEGER DEFAULT 0;
            ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until BIGINT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_early_bird INTEGER DEFAULT 1;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS sha256_hash TEXT;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS scan_status TEXT DEFAULT 'clean';

            ALTER TABLE delegate_profiles ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'India';
            ALTER TABLE delegate_profiles ADD COLUMN IF NOT EXISTS fee_category_code TEXT;
            ALTER TABLE delegate_profiles ADD COLUMN IF NOT EXISTS profile_json TEXT;
            ALTER TABLE delegate_profiles ADD COLUMN IF NOT EXISTS participant_code TEXT;

            ALTER TABLE papers ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS hidden_reason TEXT;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS hidden_at TEXT;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
            ALTER TABLE papers ADD COLUMN IF NOT EXISTS title_hash TEXT;

            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS category_code TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS category_name TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_early_bird INTEGER DEFAULT 1;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS base_fee INTEGER DEFAULT 0;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS amount_paid INTEGER DEFAULT 0;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'PENDING_VERIFICATION';
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_mode TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS phonepe_txn_id TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS bank_ref_no TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS paid_at TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS qr_payload TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_checked_in INTEGER DEFAULT 0;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checkin_timestamp TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_screenshot TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS verification_note TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS verified_by TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS utr_normalized TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS hidden_reason TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS hidden_at TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_number TEXT;
            ALTER TABLE registrations ADD COLUMN IF NOT EXISTS receipt_issued_at TEXT;

            ALTER TABLE email_logs ADD COLUMN IF NOT EXISTS dedupe_key TEXT;
            ALTER TABLE email_logs ADD COLUMN IF NOT EXISTS message_id TEXT;
            ALTER TABLE email_logs ADD COLUMN IF NOT EXISTS metadata_json TEXT;
            ALTER TABLE email_logs ADD COLUMN IF NOT EXISTS error TEXT;
            ALTER TABLE email_logs ADD COLUMN IF NOT EXISTS subject TEXT;

            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT false;
            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS hidden_reason TEXT;
            ALTER TABLE milestones ADD COLUMN IF NOT EXISTS hidden_at TEXT;

            ALTER TABLE users ADD COLUMN IF NOT EXISTS allowed_routes_json TEXT;
          `
        },
        {
          name: 'Ensure constraints and uniqueness on table columns',
          sql: `
            ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_receipt_number_key;
            ALTER TABLE registrations ADD CONSTRAINT registrations_receipt_number_key UNIQUE (receipt_number);
          `
        },
        {
          name: 'Hide existing duplicate registration and paper rows safely (is_hidden = true, keep VERIFIED or earliest)',
          sql: `
            UPDATE registrations
            SET is_hidden = true, hidden_reason = 'DUPLICATE', hidden_at = COALESCE(hidden_at, to_char(NOW(), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
            WHERE id IN (
              SELECT id FROM (
                SELECT id,
                       ROW_NUMBER() OVER (
                         PARTITION BY delegate_id
                         ORDER BY
                           CASE WHEN payment_status = 'VERIFIED' THEN 0 ELSE 1 END,
                           created_at ASC
                       ) as rn
                FROM registrations
                WHERE is_hidden = false AND payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE')
              ) sub
              WHERE rn > 1
            );

            UPDATE papers
            SET is_hidden = true, hidden_reason = 'DUPLICATE', hidden_at = COALESCE(hidden_at, to_char(NOW(), 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
            WHERE id IN (
              SELECT id FROM (
                SELECT id,
                       ROW_NUMBER() OVER (
                         PARTITION BY delegate_id, title_hash
                         ORDER BY created_at ASC
                       ) as rn
                FROM papers
                WHERE is_hidden = false AND title_hash IS NOT NULL
              ) sub
              WHERE rn > 1
            );
          `
        },
        {
          name: 'Create indexes and unique partial indexes (ignoring hidden rows)',
          sql: `
            CREATE UNIQUE INDEX IF NOT EXISTS idx_delegate_profiles_participant_code ON delegate_profiles(participant_code) WHERE participant_code IS NOT NULL;
            CREATE INDEX IF NOT EXISTS idx_rate_limits_key_window ON rate_limits(key, window_start);
            CREATE INDEX IF NOT EXISTS idx_blocked_attempts_delegate ON blocked_attempts(delegate_id);
            CREATE INDEX IF NOT EXISTS idx_blocked_attempts_type ON blocked_attempts(attempt_type);
            CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
            DO $$
            BEGIN
              BEGIN
                CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique_active ON users (LOWER(TRIM(email))) WHERE is_hidden = false;
              EXCEPTION WHEN others THEN
                RAISE NOTICE 'Skipping idx_users_email_unique_active creation due to duplicate keys: %', SQLERRM;
              END;
              BEGIN
                CREATE UNIQUE INDEX IF NOT EXISTS idx_users_mobile_unique_active ON users (mobile) WHERE mobile IS NOT NULL AND is_hidden = false;
              EXCEPTION WHEN others THEN
                RAISE NOTICE 'Skipping idx_users_mobile_unique_active creation due to duplicate keys: %', SQLERRM;
              END;
            END $$;
            CREATE INDEX IF NOT EXISTS idx_papers_delegate ON papers(delegate_id);
            CREATE INDEX IF NOT EXISTS idx_papers_track ON papers(track_id);
            CREATE INDEX IF NOT EXISTS idx_papers_status ON papers(status);
            CREATE INDEX IF NOT EXISTS idx_registrations_delegate ON registrations(delegate_id);
            CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(payment_status);
            CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_idempotency_key ON registrations(idempotency_key) WHERE idempotency_key IS NOT NULL AND is_hidden = false;
            CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_utr_unique ON registrations(utr_normalized) WHERE utr_normalized IS NOT NULL AND payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE') AND is_hidden = false;
            CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_one_active_per_delegate ON registrations(delegate_id) WHERE payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE') AND is_hidden = false;
            CREATE INDEX IF NOT EXISTS idx_registrations_utr ON registrations(utr_normalized);
            CREATE INDEX IF NOT EXISTS idx_registrations_hidden ON registrations(is_hidden);
            CREATE INDEX IF NOT EXISTS idx_papers_hidden ON papers(is_hidden);
            CREATE INDEX IF NOT EXISTS idx_papers_author_title ON papers(delegate_id, title);
            CREATE UNIQUE INDEX IF NOT EXISTS idx_papers_idempotency_key ON papers(idempotency_key) WHERE idempotency_key IS NOT NULL AND is_hidden = false;
            CREATE UNIQUE INDEX IF NOT EXISTS idx_papers_title_dedupe ON papers(delegate_id, title_hash) WHERE title_hash IS NOT NULL AND is_hidden = false;
            CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
            CREATE INDEX IF NOT EXISTS idx_sponsors_order ON sponsors(display_order);
            CREATE INDEX IF NOT EXISTS idx_volunteers_status ON volunteers(status);
            CREATE INDEX IF NOT EXISTS idx_volunteers_email_lower ON volunteers(LOWER(email));
            CREATE INDEX IF NOT EXISTS idx_certs_ref ON issued_certificates(reference_id);
            CREATE INDEX IF NOT EXISTS idx_email_broadcasts_created ON email_broadcasts(created_at);
            CREATE INDEX IF NOT EXISTS idx_delegate_inquiries_email ON delegate_inquiries(sender_email);
            CREATE INDEX IF NOT EXISTS idx_delegate_inquiries_status ON delegate_inquiries(status);
            CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(status);
            CREATE INDEX IF NOT EXISTS idx_email_logs_type ON email_logs(type);
            CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs(created_at);
            CREATE INDEX IF NOT EXISTS idx_email_logs_dedupe ON email_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;
          `
        },
        {
          name: 'Create or replace visible views (registrations_visible and papers_visible)',
          sql: `
            CREATE OR REPLACE VIEW registrations_visible AS
            SELECT * FROM registrations WHERE is_hidden = false;

            CREATE OR REPLACE VIEW papers_visible AS
            SELECT * FROM papers WHERE is_hidden = false;
          `
        }
      ];

      for (const step of steps) {
        console.log(`[DB:INIT] Running step: ${step.name}`);
        await client.query(step.sql);
      }

      await client.query('COMMIT');
      console.log('[DB] Transaction completed successfully. All schema updates, indexes, and views applied.');

      await client.query(
        `INSERT INTO site_settings (key, value_json, updated_at) VALUES ('schema_version', $1, $2)
         ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = EXCLUDED.updated_at`,
        [JSON.stringify({ version: 5 }), new Date().toISOString()]
      );
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('[DB:ERROR] Transaction rolled back due to error:', err);
      throw err;
    } finally {
      client.release();
    }

    await seedPostgresDatabase(pool);
  })().catch((error) => {
    initPromise = null;
    console.error('[DB] Error initializing PostgreSQL database:', error);
    throw error;
  });

  return initPromise;
}

/**
 * Cheap runtime connection check: just verifies the pool can run a trivial query.
 * Used on every API request instead of the full schema+seed init.
 */
export async function dbHealthCheck(): Promise<void> {
  await pool.query('SELECT 1');
}

/**
 * One-time database initialization: creates schema, indexes, and seeds.
 * Intended to be run via `npm run db:init` (migration step), not on every request.
 */
export async function initDatabaseOnce(): Promise<void> {
  return initDatabase();
}
