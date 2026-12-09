import { pool as db } from '../db/databasePg';

export async function issueOtp(identifier: string): Promise<string> {
  const cleanId = identifier.trim().toLowerCase();
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  await db.query(
    `INSERT INTO otps (identifier, otp_code, expires_at, attempts)
     VALUES ($1, $2, $3, 0)
     ON CONFLICT(identifier) DO UPDATE SET
       otp_code = EXCLUDED.otp_code,
       expires_at = EXCLUDED.expires_at,
       attempts = 0`,
    [cleanId, code, expiresAt]
  );

  return code;
}

export async function verifyOtp(
  identifier: string,
  inputCode: string,
  consume = true
): Promise<{ success: boolean; message: string }> {
  const cleanId = identifier.trim().toLowerCase();
  const result = await db.query('SELECT * FROM otps WHERE identifier = $1', [cleanId]);
  const row = result.rows[0] as
    | {
        identifier: string;
        otp_code: string;
        expires_at: number;
        attempts: number;
      }
    | undefined;

  if (!row) {
    return { success: false, message: 'No active OTP found. Please request a new code.' };
  }

  if (Date.now() > Number(row.expires_at)) {
    await db.query('DELETE FROM otps WHERE identifier = $1', [cleanId]);
    return { success: false, message: 'OTP has expired. Please request a new code.' };
  }

  if (Number(row.attempts) >= 5) {
    await db.query('DELETE FROM otps WHERE identifier = $1', [cleanId]);
    return { success: false, message: 'Too many incorrect attempts. Please request a new code.' };
  }

  if (row.otp_code !== inputCode.trim()) {
    await db.query('UPDATE otps SET attempts = attempts + 1 WHERE identifier = $1', [cleanId]);
    return { success: false, message: 'Incorrect OTP. Please check and re-enter.' };
  }

  if (consume) {
    await db.query('DELETE FROM otps WHERE identifier = $1', [cleanId]);
  }
  return { success: true, message: 'OTP verified successfully.' };
}
