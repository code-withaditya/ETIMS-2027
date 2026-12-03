import { db } from '../db/database';

export function issueOtp(identifier: string): string {
  const cleanId = identifier.trim().toLowerCase();
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  db.prepare(`
    INSERT INTO otps (identifier, otp_code, expires_at, attempts)
    VALUES (?, ?, ?, 0)
    ON CONFLICT(identifier) DO UPDATE SET
      otp_code = excluded.otp_code,
      expires_at = excluded.expires_at,
      attempts = 0
  `).run(cleanId, code, expiresAt);

  return code;
}

export function verifyOtp(identifier: string, inputCode: string): { success: boolean; message: string } {
  const cleanId = identifier.trim().toLowerCase();
  const row = db.prepare('SELECT * FROM otps WHERE identifier = ?').get(cleanId) as {
    identifier: string;
    otp_code: string;
    expires_at: number;
    attempts: number;
  } | undefined;

  if (!row) {
    return { success: false, message: 'No active OTP found. Please request a new code.' };
  }

  if (Date.now() > row.expires_at) {
    db.prepare('DELETE FROM otps WHERE identifier = ?').run(cleanId);
    return { success: false, message: 'OTP has expired. Please request a new code.' };
  }

  if (row.attempts >= 5) {
    db.prepare('DELETE FROM otps WHERE identifier = ?').run(cleanId);
    return { success: false, message: 'Too many incorrect attempts. Please request a new code.' };
  }

  if (row.otp_code !== inputCode.trim()) {
    db.prepare('UPDATE otps SET attempts = attempts + 1 WHERE identifier = ?').run(cleanId);
    return { success: false, message: 'Incorrect OTP. Please check and re-enter.' };
  }

  // Success - consume OTP
  db.prepare('DELETE FROM otps WHERE identifier = ?').run(cleanId);
  return { success: true, message: 'OTP verified successfully.' };
}
