import { ImapFlow } from 'imapflow';

export interface ImapMessageHeader {
  uid: string;
  subject: string;
  from: string;
  fromEmail: string;
  date: string;
}

export interface ImapFetchResult {
  configured: boolean;
  account: string;
  messages: ImapMessageHeader[];
  error?: string;
}

/**
 * Fetches recent inbox message envelopes from etims.notification.nsit@gmail.com
 * using the official `imapflow` library (TLS port 993).
 */
export async function fetchGmailInboxHeaders(limit = 20): Promise<ImapFetchResult> {
  const host = process.env.IMAP_HOST || 'imap.gmail.com';
  const port = Number(process.env.IMAP_PORT || 993);
  const user = process.env.IMAP_USER || 'etims.notification.nsit@gmail.com';
  const pass = process.env.IMAP_APP_PASSWORD || process.env.IMAP_PASS || '';

  if (!pass) {
    return {
      configured: false,
      account: user,
      messages: [],
      error: 'IMAP_APP_PASSWORD is not configured in the backend environment variables.',
    };
  }

  const client = new ImapFlow({
    host,
    port,
    secure: true,
    auth: { user, pass },
    logger: false,
  });

  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');
    const messages: ImapMessageHeader[] = [];

    try {
      const total = Number((client.mailbox as any)?.exists || 0);
      if (total > 0) {
        const start = Math.max(1, total - limit + 1);
        for await (const msg of client.fetch(`${start}:*`, { envelope: true, uid: true })) {
          const fromObj = msg.envelope?.from?.[0];
          const fromEmail = String(fromObj?.address || '').trim().toLowerCase();
          const fromDisplay = fromObj?.name ? `${fromObj.name} <${fromEmail}>` : fromEmail || 'Unknown';
          messages.push({
            uid: String(msg.uid || msg.seq),
            subject: String(msg.envelope?.subject || '(No Subject)'),
            from: fromDisplay,
            fromEmail,
            date: msg.envelope?.date ? new Date(msg.envelope.date).toISOString() : '',
          });
        }
        messages.reverse();
      }
    } finally {
      lock.release();
    }

    await client.logout();
    return {
      configured: true,
      account: user,
      messages,
    };
  } catch (err: any) {
    try {
      await client.logout();
    } catch {
      // ignore logout cleanup errors
    }
    return {
      configured: true,
      account: user,
      messages: [],
      error: err?.message || 'Failed to sync IMAP inbox via ImapFlow.',
    };
  }
}
