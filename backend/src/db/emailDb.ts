import { Pool } from 'pg';

export async function createEmailTables(pool: Pool) {
  const query = `
    -- Broadcast History Table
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

    -- Delegate Inbox & Inquiries Table
    CREATE TABLE IF NOT EXISTS delegate_inquiries (
      id TEXT PRIMARY KEY,
      delegate_id TEXT,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      source TEXT NOT NULL, -- 'contact_form' | 'direct_email' | 'delegate_dashboard'
      status TEXT NOT NULL, -- 'unread' | 'read' | 'replied'
      created_at TEXT NOT NULL,
      reply_message TEXT,
      replied_at TEXT,
      replied_by TEXT
    );

    -- Email Delivery & Failure Audit Logs Table
    CREATE TABLE IF NOT EXISTS email_logs (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT,
      status TEXT NOT NULL, -- 'SENT' | 'FAILED'
      error TEXT,
      metadata_json TEXT,
      message_id TEXT,
      dedupe_key TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_email_broadcasts_created ON email_broadcasts(created_at);
    CREATE INDEX IF NOT EXISTS idx_delegate_inquiries_email ON delegate_inquiries(sender_email);
    CREATE INDEX IF NOT EXISTS idx_delegate_inquiries_status ON delegate_inquiries(status);
    CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(status);
    CREATE INDEX IF NOT EXISTS idx_email_logs_type ON email_logs(type);
    CREATE INDEX IF NOT EXISTS idx_email_logs_created ON email_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_email_logs_dedupe ON email_logs(dedupe_key) WHERE dedupe_key IS NOT NULL;
  `;
  try {
    await pool.query(query);
    console.log('[DB] Email Center tables successfully initialized.');
  } catch (err) {
    console.error('[DB] Error initializing Email Center tables:', err);
  }
}
