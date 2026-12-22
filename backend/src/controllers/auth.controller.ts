import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { pool as db } from '../db/databasePg';
import { signToken } from '../utils/jwt';
import { issueOtp, verifyOtp } from '../utils/otp';
import { checkRateLimit } from '../utils/rateLimit';
import { AuthRequest } from '../middleware/auth.middleware';
import { MailService, sendMail } from '../services/mail.service';
import { ENV } from '../config/env';

function parseAllowedRoutes(rawJson?: string | null, role?: string): string[] {
  if (String(role || '').toUpperCase() === 'SUPER_ADMIN') {
    return ['/admin'];
  }
  if (!rawJson) return ['/admin'];
  try {
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed)) {
      const clean = parsed.map((r) => String(r || '').trim()).filter(Boolean);
      return clean.includes('/admin') ? clean : ['/admin', ...clean];
    }
  } catch {
    // ignore malformed json
  }
  return ['/admin'];
}

// Native Node.js crypto base32 + HMAC-SHA1 TOTP helper (zero external ESM dependencies)
const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(base32: string): Buffer {
  const cleaned = base32.replace(/=+$/, '').toUpperCase();
  let bits = '';
  for (let i = 0; i < cleaned.length; i++) {
    const val = BASE32_CHARS.indexOf(cleaned[i]);
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, '0');
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.substr(i, 8), 2));
  }
  return Buffer.from(bytes);
}

function base32Encode(buffer: Buffer): string {
  let bits = '';
  for (let i = 0; i < buffer.length; i++) {
    bits += buffer[i].toString(2).padStart(8, '0');
  }
  let output = '';
  for (let i = 0; i + 5 <= bits.length; i += 5) {
    const val = parseInt(bits.substr(i, 5), 2);
    output += BASE32_CHARS[val];
  }
  return output;
}

function generateTotpToken(secret: string, windowTime = 30, digits = 6, timestampMs = Date.now()): string {
  try {
    const key = base32Decode(secret);
    let counter = Math.floor(timestampMs / 1000 / windowTime);
    const buffer = Buffer.alloc(8);
    for (let i = 7; i >= 0; i--) {
      buffer[i] = counter & 0xff;
      counter = Math.floor(counter / 256);
    }
    const hmac = crypto.createHmac('sha1', key).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const binary =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    const otp = binary % Math.pow(10, digits);
    return otp.toString().padStart(digits, '0');
  } catch {
    return '';
  }
}

const authenticator = {
  generateSecret: () => {
    const buf = crypto.randomBytes(20);
    return base32Encode(buf);
  },
  keyuri: (user: string, issuer: string, secret: string) => {
    return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(user)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;
  },
  check: (token: string, secret: string) => {
    if (!token || !secret) return false;
    const cleanToken = token.trim();
    const nowMs = Date.now();
    for (const offsetSec of [0, -30, 30]) {
      const expected = generateTotpToken(secret, 30, 6, nowMs + offsetSec * 1000);
      if (expected && expected === cleanToken) {
        return true;
      }
    }
    return false;
  },
};

function mapProfileRow(row: any) {
  if (!row) return null;
  let parsed: Record<string, any> = {};
  if (row.profile_json) {
    try {
      parsed = JSON.parse(row.profile_json);
    } catch {
      parsed = {};
    }
  }
  return {
    ...parsed,
    id: parsed.id || `PROF-${row.delegate_id}`,
    delegateId: row.delegate_id,
    participantCode: row.participant_code || parsed.participantCode,
    fullName: row.full_name || parsed.fullName,
    email: row.email || parsed.email,
    mobile: row.mobile || parsed.mobile,
    delegateType: row.delegate_type || parsed.delegateType || 'student',
    institution: row.institution || parsed.institution || '',
    city: row.city || parsed.city || '',
    state: row.state || parsed.state || '',
    country: row.country || parsed.country || 'India',
    feeCategoryCode: row.fee_category_code || parsed.feeCategoryCode || 'UG_STUDENT',
    mealPreference: row.dietary_preference || parsed.mealPreference || 'veg',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class AuthController {
  /**
   * Staff Admin Login (Checks password and enforces TOTP if enabled)
   */
  static async staffLogin(req: Request, res: Response) {
    try {
      const { email, password, totpCode } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
      }

      const cleanEmail = email.trim().toLowerCase();

      // Rate limit staff login attempts per IP (DB-backed, survives cold starts)
      const ip = req.ip || '127.0.0.1';
      const rl = await checkRateLimit(`staff-login:${ip}`, 5, 15 * 60 * 1000);
      if (!rl.allowed) {
        return res.status(429).json({
          success: false,
          message: 'Too many login attempts. Please try again later.',
          resetAt: rl.resetAt,
        });
      }

      const userRes = await db.query(
        "SELECT * FROM users WHERE LOWER(email) = $1 AND UPPER(role) NOT IN ('DELEGATE', 'VOLUNTEER')",
        [cleanEmail]
      );
      const user = userRes.rows[0] as any;

      const now = Date.now();
      if (user && Number(user.locked_until) > 0 && now < Number(user.locked_until)) {
        const waitSeconds = Math.ceil((Number(user.locked_until) - now) / 1000);
        return res.status(429).json({
          success: false,
          message: `Account is locked due to 5 consecutive failed attempts. Please wait ${waitSeconds} seconds.`,
        });
      }

      const recordFailure = async (count: number) => {
        const failedCount = count + 1;
        const lockedUntil = failedCount >= 5 ? now + 5 * 60 * 1000 : null;
        await db.query(
          `UPDATE users SET login_failed_count = $1, locked_until = $2, updated_at = $3 WHERE LOWER(email) = $4`,
          [failedCount, lockedUntil || null, new Date().toISOString(), cleanEmail],
        );
        return failedCount;
      };

      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        const failedCount = user ? Number(user.login_failed_count) : 0;
        const next = await recordFailure(failedCount);
        if (next >= 5) {
          return res.status(429).json({
            success: false,
            message: 'Account locked for 5 minutes due to 5 failed login attempts.',
          });
        }
        return res.status(401).json({
          success: false,
          message: `Invalid credentials. ${5 - next} attempt(s) remaining before account lockout.`,
        });
      }

      if (Number(user.totp_enabled) === 1) {
        if (!totpCode) {
          return res.status(200).json({
            success: false,
            requiresTotp: true,
            message: 'Multi-Factor Authentication code is required.',
          });
        }

        const isValidTotp = authenticator.check(totpCode.trim(), user.totp_secret);
        if (!isValidTotp) {
          const failedCount = Number(user.login_failed_count);
          const next = await recordFailure(failedCount);
          return res.status(401).json({
            success: false,
            requiresTotp: true,
            message: next >= 5
              ? 'Account locked for 5 minutes due to 5 failed login attempts.'
              : `Invalid authenticator code. ${5 - next} attempt(s) remaining before account lockout.`,
          });
        }
      }

      // Successful login: reset lockout counter
      await db.query(
        `UPDATE users SET login_failed_count = 0, locked_until = NULL, updated_at = $1 WHERE id = $2`,
        [new Date().toISOString(), user.id],
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'STAFF_LOGIN', 'Staff logged into CMS dashboard.', $6)`,
        [`audit_${Date.now()}`, new Date().toISOString(), user.id, user.name, user.role, req.ip || '127.0.0.1']
      );

      const token = signToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.json({
        success: true,
        message: 'Staff authenticated successfully.',
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
          allowedRoutes: parseAllowedRoutes(user.allowed_routes_json, user.role),
          mustChangePassword: Number(user.must_change_password) === 1,
        },
      });
    } catch (error: any) {
      console.error('[Staff Login Error]', error);
      res.status(500).json({ success: false, message: 'Internal server error during staff login.' });
    }
  }

  static async setupTotp(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const userRes = await db.query('SELECT email FROM users WHERE id = $1', [userId]);
      const user = userRes.rows[0] as any;
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      const tempSecret = authenticator.generateSecret();
      const otpauth = authenticator.keyuri(user.email, 'ETIMS 2027 Admin', tempSecret);
      const qrCodeUrl = await QRCode.toDataURL(otpauth);

      await db.query('UPDATE users SET totp_temp_secret = $1 WHERE id = $2', [tempSecret, userId]);

      res.json({ success: true, secret: tempSecret, qrCodeUrl });
    } catch (error: any) {
      console.error('[Setup TOTP Error]', error);
      res.status(500).json({ success: false, message: 'Failed to initialize TOTP.' });
    }
  }

  static async enableTotp(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { token } = req.body;

      if (!userId || !token) {
        return res.status(400).json({ success: false, message: 'Verification token is required.' });
      }

      // Rate limit TOTP verification per user
      const totpRl = await checkRateLimit(`totp-verify:${userId}`, 10, 15 * 60 * 1000);
      if (!totpRl.allowed) {
        return res.status(429).json({
          success: false,
          message: 'Too many TOTP verification attempts. Please try again later.',
          resetAt: totpRl.resetAt,
        });
      }

      const userRes = await db.query('SELECT totp_temp_secret FROM users WHERE id = $1', [userId]);
      const user = userRes.rows[0] as any;
      if (!user || !user.totp_temp_secret) {
        return res.status(400).json({ success: false, message: 'Please initialize TOTP setup first.' });
      }

      const isValid = authenticator.check(token.trim(), user.totp_temp_secret);
      if (!isValid) {
        return res.status(400).json({ success: false, message: 'Invalid verification code. Please try again.' });
      }

      await db.query(
        'UPDATE users SET totp_secret = totp_temp_secret, totp_enabled = 1, totp_temp_secret = NULL WHERE id = $1',
        [userId]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'TOTP_ENABLED', 'Enabled 2FA authenticator security.', $6)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          userId,
          req.user?.name || 'Staff',
          req.user?.role || 'SUPER_ADMIN',
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: 'Multi-factor authentication (TOTP) successfully enabled.' });
    } catch (error: any) {
      console.error('[Enable TOTP Error]', error);
      res.status(500).json({ success: false, message: 'Failed to enable TOTP.' });
    }
  }

  static async disableTotp(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      await db.query(
        'UPDATE users SET totp_enabled = 0, totp_secret = NULL, totp_temp_secret = NULL WHERE id = $1',
        [userId]
      );

      res.json({ success: true, message: 'Multi-factor authentication disabled.' });
    } catch (error: any) {
      console.error('[Disable TOTP Error]', error);
      res.status(500).json({ success: false, message: 'Failed to disable TOTP.' });
    }
  }

  static async getTotpStatus(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const userRes = await db.query('SELECT totp_enabled FROM users WHERE id = $1', [userId]);
      const user = userRes.rows[0] as any;
      res.json({ success: true, enabled: user ? Number(user.totp_enabled) === 1 : false });
    } catch (error: any) {
      console.error('[Get TOTP Status Error]', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve TOTP status.' });
    }
  }

  /**
   * Request Email OTP (Persisted in PostgreSQL otps table)
   */
  static async requestOtp(req: Request, res: Response) {
    const { identifier, name, mobile } = req.body;
    if (!identifier || !identifier.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email address is required for OTP verification.' });
    }

    const cleanEmail = identifier.trim().toLowerCase();
    const cleanMobile = typeof mobile === 'string' ? mobile.replace(/\D/g, '').slice(-10) : '';

    // Check if an account already exists with this email or mobile before sending OTP
    try {
      const existing = cleanMobile
        ? await db.query(
            `SELECT email, mobile FROM users WHERE (LOWER(email) = $1 OR mobile = $2) AND (is_hidden = false OR is_hidden IS NULL) LIMIT 1`,
            [cleanEmail, cleanMobile]
          )
        : await db.query(
            `SELECT email, mobile FROM users WHERE LOWER(email) = $1 AND (is_hidden = false OR is_hidden IS NULL) LIMIT 1`,
            [cleanEmail]
          );

      if (existing.rows.length > 0) {
        const row = existing.rows[0];
        const emailMatch = (row.email || '').toLowerCase() === cleanEmail;
        const mobileMatch = cleanMobile && (row.mobile || '') === cleanMobile;
        const conflictType = emailMatch && mobileMatch ? 'both' : mobileMatch ? 'mobile' : 'email';
        return res.status(409).json({
          success: false,
          accountExists: true,
          conflictType,
          message:
            conflictType === 'mobile'
              ? 'This mobile number is already registered with another account.'
              : `An account already exists with ${cleanEmail}. Please log in instead.`,
        });
      }
    } catch (checkErr) {
      console.error('[Request OTP Duplicate Check Error]', checkErr);
    }

    // Rate limit OTP requests max 5 per hour per email and IP
    const otpIp = req.ip || '127.0.0.1';
    const [ipRl, emailRl] = await Promise.all([
      checkRateLimit(`otp-request-ip:${otpIp}`, 5, 60 * 60 * 1000),
      checkRateLimit(`otp-request-email:${cleanEmail}`, 5, 60 * 60 * 1000),
    ]);
    if (!ipRl.allowed || !emailRl.allowed) {
      return res.status(429).json({
        success: false,
        message: 'Too many OTP requests. Please try again later (max 5 per hour).',
      });
    }

    try {
      const otp = await issueOtp(cleanEmail);
      await MailService.sendRegistrationOtp(cleanEmail, name || 'Participant', otp);

      res.json({
        success: true,
        message: `Email verification OTP successfully sent to ${cleanEmail}.`,
      });
    } catch (error: any) {
      console.error('[Request OTP Error]', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to generate or send OTP.' });
    }
  }

  static async requestPasswordResetOtp(req: Request, res: Response) {
    const emailInput = req.body?.email || req.body?.identifier || req.body?.data?.email || req.body?.emailAddress;
    const cleanEmail = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    // Rate limit password-reset OTP requests per IP
    const pwIp = req.ip || '127.0.0.1';
    const pwRl = await checkRateLimit(`otp-reset:${pwIp}`, 5, 15 * 60 * 1000);
    if (!pwRl.allowed) {
      return res.status(429).json({
        success: false,
        message: 'Too many OTP requests. Please try again later.',
        resetAt: pwRl.resetAt,
      });
    }

    try {
      const userRes = await db.query('SELECT email, name FROM users WHERE LOWER(email) = $1 OR mobile = $1', [cleanEmail]);
      const user = userRes.rows[0] as any;

      if (!user) {
        return res.status(404).json({ success: false, message: `No account found with email or mobile: ${cleanEmail}` });
      }

      const targetEmail = (user.email || cleanEmail).trim().toLowerCase();
      const otp = await issueOtp(cleanEmail);
      if (targetEmail !== cleanEmail) {
        await issueOtp(targetEmail);
      }

      await MailService.sendForgotPasswordOtp(targetEmail, user.name || 'Delegate', otp);

      res.json({
        success: true,
        message: `Password reset OTP successfully sent to ${targetEmail}.`,
      });
    } catch (error: any) {
      console.error('[Password Reset OTP Error]', error);
      res.status(500).json({
        success: false,
        message: `Failed to send password reset email: ${error.message || 'SMTP connection error'}`,
      });
    }
  }

  /**
   * Verify OTP against PostgreSQL otps table
   */
  static async checkOtp(req: Request, res: Response) {
    try {
      const { identifier, otp, consume, mobile } = req.body;
      if (!identifier || !otp) {
        return res.status(400).json({ success: false, message: 'Identifier and OTP code are required.' });
      }

      // Rate limit OTP verification attempts and overall signup checks per IP
      const otpvIp = req.ip || '127.0.0.1';
      const [otpvRl, signupCheckRl] = await Promise.all([
        checkRateLimit(`otp-verify:${otpvIp}`, 5, 15 * 60 * 1000),
        checkRateLimit(`signup-check:${otpvIp}`, 20, 60 * 60 * 1000),
      ]);
      if (!otpvRl.allowed || !signupCheckRl.allowed) {
        return res.status(429).json({
          success: false,
          message: 'Too many verification attempts. Please try again later.',
        });
      }

      const cleanEmail = identifier.trim().toLowerCase();
      // Normalize mobile: keep digits, drop leading +91, 91 or 0
      const rawMobile = mobile ? String(mobile).replace(/\D/g, '') : '';
      let cleanMobile = rawMobile;
      if (rawMobile.length === 12 && rawMobile.startsWith('91')) cleanMobile = rawMobile.substring(2);
      else if (rawMobile.length === 11 && rawMobile.startsWith('0')) cleanMobile = rawMobile.substring(1);

      const result = await verifyOtp(cleanEmail, otp, consume !== false);
      if (!result.success) {
        return res.status(400).json(result);
      }

      // Check if account already exists among non-hidden users (is_hidden = false)
      let accountStatus: 'new' | 'exists' = 'new';
      let conflict: null | 'email' | 'mobile' | 'both' = null;

      const userQuery = await db.query(
        `SELECT email, mobile FROM users WHERE (LOWER(email) = $1 OR ($2 != '' AND mobile = $2)) AND (is_hidden = false OR is_hidden IS NULL)`,
        [cleanEmail, cleanMobile]
      );

      if (userQuery.rows.length > 0) {
        accountStatus = 'exists';
        const found = userQuery.rows[0];
        const emailMatch = found.email.toLowerCase() === cleanEmail;
        const mobileMatch = cleanMobile !== '' && found.mobile === cleanMobile;
        if (emailMatch && mobileMatch) conflict = 'both';
        else if (emailMatch) conflict = 'email';
        else conflict = 'mobile';
      }

      res.json({
        success: true,
        message: 'OTP verified successfully.',
        accountStatus,
        conflict,
      });
    } catch (error: any) {
      console.error('[Verify OTP Error]', error);
      res.status(500).json({ success: false, message: 'Failed to verify OTP.' });
    }
  }

  /**
   * Delegate Signup (Persists user in PostgreSQL users table)
   */
  static async delegateSignup(req: Request, res: Response) {
    try {
      const { email, mobile, password, name, otp } = req.body;

      // Enforce live PostgreSQL registration gateway controls
      const regCtrlRes = await db.query("SELECT value_json FROM site_settings WHERE key = 'registration_controls'");
      if (regCtrlRes.rows[0]?.value_json) {
        try {
          const ctrl = JSON.parse(regCtrlRes.rows[0].value_json);
          if (ctrl.isOpen === false) {
            return res.status(403).json({
              success: false,
              message: ctrl.closedMsg || 'Registrations for ETIMS 2027 have been temporarily suspended by the Admin.',
            });
          }
          if (ctrl.maxLimit && Number(ctrl.maxLimit) > 0) {
            const countRes = await db.query("SELECT COUNT(*)::int as total FROM users WHERE UPPER(role) = 'DELEGATE'");
            if ((countRes.rows[0]?.total || 0) >= Number(ctrl.maxLimit)) {
              return res.status(403).json({
                success: false,
                message: `Maximum delegate registration capacity (${ctrl.maxLimit}) has been reached.`,
              });
            }
          }
        } catch {
          // ignore malformed config
        }
      }

      if (!email || !mobile || !password) {
        return res.status(400).json({ success: false, message: 'Email, mobile, and password are required.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const rawMobile = mobile ? String(mobile).replace(/\D/g, '') : '';
      let cleanMobile = rawMobile;
      if (rawMobile.length === 12 && rawMobile.startsWith('91')) cleanMobile = rawMobile.substring(2);
      else if (rawMobile.length === 11 && rawMobile.startsWith('0')) cleanMobile = rawMobile.substring(1);
      const displayName = (name && String(name).trim()) || cleanEmail.split('@')[0];

      if (otp) {
        const otpRes = await verifyOtp(cleanEmail, otp, true);
        if (!otpRes.success) {
          return res.status(400).json(otpRes);
        }
      }

      const existingRes = await db.query(
        'SELECT id FROM users WHERE (LOWER(email) = $1 OR ($2 != \'\' AND mobile = $2)) AND (is_hidden = false OR is_hidden IS NULL)',
        [cleanEmail, cleanMobile]
      );
      if (existingRes.rows.length > 0) {
        return res.status(409).json({ success: false, message: 'An account with this email or mobile already exists.' });
      }

      const delegateId = `del_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
      
      // Generate cryptographically secure random participant code: ETIMS27-P-7KQ9M2XA
      const randomPartHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const participantCode = `ETIMS27-P-${randomPartHex}`;

      const pwdHash = bcrypt.hashSync(password, 10);
      const now = new Date().toISOString();

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
           VALUES ($1, $2, $3, $4, 'DELEGATE', $5, 1, $6, $7)`,
          [delegateId, cleanEmail, cleanMobile, pwdHash, displayName, now, now]
        );
        await client.query(
          `INSERT INTO delegate_profiles (delegate_id, participant_code, full_name, email, mobile, delegate_type, institution, is_complete, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, 'student', 'ETIMS Participant', 0, $6, $7)
           ON CONFLICT (delegate_id) DO UPDATE SET participant_code = EXCLUDED.participant_code`,
          [delegateId, participantCode, displayName, cleanEmail, cleanMobile, now, now]
        );
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        client.release();
        throw err;
      }
      client.release();

      const token = signToken({
        userId: delegateId,
        email: cleanEmail,
        role: 'DELEGATE',
        name: displayName,
      });

      MailService.sendRegistrationSuccess(cleanEmail, {
        delegateId,
        name: displayName,
        email: cleanEmail,
        mobile: cleanMobile,
        category: 'Registered Delegate',
        institution: 'ETIMS 2027 Participant',
      }).catch((err) => console.error('[Registration Email Error]', err));

      res.status(201).json({
        success: true,
        message: 'Delegate account created successfully.',
        token,
        user: {
          id: delegateId,
          email: cleanEmail,
          mobile: cleanMobile,
          role: 'DELEGATE',
          name: displayName,
          hasProfile: false,
          createdAt: now,
        },
      });
    } catch (error: any) {
      console.error('[Delegate Signup Error]', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to create delegate account.' });
    }
  }

  /**
   * Delegate Login (Queries PostgreSQL users + delegate_profiles)
   */
  static async delegateLogin(req: Request, res: Response) {
    try {
      const { identifier, password } = req.body;

      if (!identifier || !password) {
        return res.status(400).json({ success: false, message: 'Identifier and password are required.' });
      }

      const cleanId = identifier.trim().toLowerCase();

      // Rate limit delegate login per IP
      const dlIp = req.ip || '127.0.0.1';
      const dlRl = await checkRateLimit(`delegate-login:${dlIp}`, 5, 15 * 60 * 1000);
      if (!dlRl.allowed) {
        return res.status(429).json({
          success: false,
          message: 'Too many login attempts. Please try again later.',
          resetAt: dlRl.resetAt,
        });
      }

      const userRes = await db.query(
        `SELECT * FROM users
         WHERE (LOWER(email) = $1 OR mobile = $1) AND UPPER(role) = 'DELEGATE'`,
        [cleanId]
      );
      const user = userRes.rows[0] as any;

      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Please verify your email/mobile and password.',
        });
      }

      const profileRes = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [user.id]);
      const profile = mapProfileRow(profileRes.rows[0]);

      const token = signToken({
        userId: user.id,
        email: user.email,
        role: 'DELEGATE',
        name: user.name,
      });

      res.json({
        success: true,
        message: 'Login successful.',
        token,
        user: {
          id: user.id,
          email: user.email,
          mobile: user.mobile,
          role: 'DELEGATE',
          name: user.name,
          hasProfile: !!profile,
          createdAt: user.created_at,
        },
        profile,
      });
    } catch (error: any) {
      console.error('[Delegate Login Error]', error);
      res.status(500).json({ success: false, message: 'Internal server error during login.' });
    }
  }

  /**
   * Reset Password (Forgot Password)
   */
  static async resetPassword(req: Request, res: Response) {
    try {
      const { identifier, otp, newPassword } = req.body;

      if (!identifier || !otp || !newPassword) {
        return res.status(400).json({ success: false, message: 'Identifier, OTP code, and new password are required.' });
      }

      const cleanId = identifier.trim().toLowerCase();
      const otpRes = await verifyOtp(cleanId, otp, true);
      if (!otpRes.success) {
        return res.status(400).json(otpRes);
      }

      const userRes = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 OR mobile = $1', [cleanId]);
      const user = userRes.rows[0] as any;
      if (!user) {
        return res.status(404).json({ success: false, message: 'Account not found.' });
      }

      const pwdHash = bcrypt.hashSync(newPassword, 10);
      await db.query('UPDATE users SET password_hash = $1, updated_at = $2 WHERE id = $3', [
        pwdHash,
        new Date().toISOString(),
        user.id,
      ]);

      res.json({ success: true, message: 'Password reset successfully. You may now log in.' });
    } catch (error: any) {
      console.error('[Reset Password Error]', error);
      res.status(500).json({ success: false, message: 'Failed to reset password.' });
    }
  }

  /**
   * Current Authenticated User Info
   */
  static async me(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authenticated.' });
      }

      const result = await db.query(
        `SELECT
           u.id, u.email, u.mobile, u.role, u.name, u.is_verified, u.allowed_routes_json, u.created_at,
           dp.delegate_id AS dp_delegate_id,
           dp.participant_code AS dp_participant_code,
           dp.full_name AS dp_full_name,
           dp.email AS dp_email,
           dp.mobile AS dp_mobile,
           dp.delegate_type AS dp_delegate_type,
           dp.institution AS dp_institution,
           dp.city AS dp_city,
           dp.state AS dp_state,
           dp.country AS dp_country,
           dp.fee_category_code AS dp_fee_category_code,
           dp.dietary_preference AS dp_dietary_preference,
           dp.profile_json AS dp_profile_json,
           dp.created_at AS dp_created_at,
           dp.updated_at AS dp_updated_at
         FROM users u
         LEFT JOIN delegate_profiles dp ON dp.delegate_id = u.id
         WHERE u.id = $1`,
        [req.user.userId]
      );
      const row = result.rows[0] as any;
      if (!row) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      const user = {
        id: row.id,
        email: row.email,
        mobile: row.mobile,
        role: row.role,
        name: row.name,
        is_verified: row.is_verified,
        allowedRoutes: parseAllowedRoutes(row.allowed_routes_json, row.role),
        created_at: row.created_at,
      };

      let profile = null;
      if (String(user.role).toUpperCase() === 'DELEGATE' && row.dp_delegate_id) {
        profile = mapProfileRow({
          delegate_id: row.dp_delegate_id,
          participant_code: row.dp_participant_code,
          full_name: row.dp_full_name,
          email: row.dp_email,
          mobile: row.dp_mobile,
          delegate_type: row.dp_delegate_type,
          institution: row.dp_institution,
          city: row.dp_city,
          state: row.dp_state,
          country: row.dp_country,
          fee_category_code: row.dp_fee_category_code,
          dietary_preference: row.dp_dietary_preference,
          profile_json: row.dp_profile_json,
          created_at: row.dp_created_at,
          updated_at: row.dp_updated_at,
        });
      }

      res.json({
        success: true,
        user: {
          ...user,
          hasProfile: !!profile,
        },
        profile,
      });
    } catch (error: any) {
      console.error('[Auth Me Error]', error);
      res.status(500).json({ success: false, message: 'Failed to load user profile.' });
    }
  }

  /**
   * SUPER_ADMIN: List all Staff Admins & primary Super Admin from PostgreSQL
   */
  static async listStaff(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query(
        `SELECT id, email, name, role, allowed_routes_json, is_verified, must_change_password, created_at, updated_at
         FROM users
         WHERE UPPER(role) NOT IN ('DELEGATE', 'VOLUNTEER')
         ORDER BY CASE WHEN UPPER(role) = 'SUPER_ADMIN' THEN 0 ELSE 1 END, created_at ASC`
      );
      const staff = result.rows.map((r: any) => ({
        id: r.id,
        email: r.email,
        name: r.name,
        role: r.role,
        allowedRoutes: parseAllowedRoutes(r.allowed_routes_json, r.role),
        isPrimarySuperAdmin:
          String(r.role).toUpperCase() === 'SUPER_ADMIN' &&
          (!ENV.ADMIN_EMAIL || String(r.email).toLowerCase() === ENV.ADMIN_EMAIL.toLowerCase()),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
      res.json({ success: true, staff });
    } catch (error: any) {
      console.error('[List Staff Error]', error);
      res.status(500).json({ success: false, message: 'Failed to load staff accounts.' });
    }
  }

  /**
   * SUPER_ADMIN: Create a new Staff Admin in PostgreSQL and email credentials
   */
  static async createStaff(req: AuthRequest, res: Response) {
    try {
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      const cleanName = String(req.body?.name || '').trim();
      const rawPassword = String(req.body?.password || '').trim();
      const allowedRoutesRaw: string[] = Array.isArray(req.body?.allowedRoutes) ? req.body.allowedRoutes : ['/admin'];

      if (!cleanEmail || !cleanName || !rawPassword) {
        return res.status(400).json({ success: false, message: 'Email, full name, and password are required.' });
      }
      if (rawPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      }

      const existing = await db.query('SELECT id, role FROM users WHERE LOWER(email) = $1', [cleanEmail]);
      if (existing.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: `An account with email ${cleanEmail} already exists (${existing.rows[0].role}).`,
        });
      }

      const allowedRoutes = Array.from(
        new Set(['/admin', ...allowedRoutesRaw.map((r) => String(r || '').trim()).filter(Boolean)])
      );
      const id = `staff-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
      const passwordHash = await bcrypt.hash(rawPassword, 10);
      const now = new Date().toISOString();

      await db.query(
        `INSERT INTO users (id, email, password_hash, role, name, is_verified, allowed_routes_json, created_at, updated_at)
         VALUES ($1, $2, $3, 'CUSTOM_ADMIN', $4, 1, $5, $6, $7)`,
        [id, cleanEmail, passwordHash, cleanName, JSON.stringify(allowedRoutes), now, now]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'CREATE_STAFF_ADMIN', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'SUPER_ADMIN',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Created PostgreSQL staff admin ${cleanEmail} (${allowedRoutes.length} modules).`,
          req.ip || '127.0.0.1',
        ]
      );

      const mailRes = await sendMail('staff_admin_created', {
        to: cleanEmail,
        name: cleanName,
        email: cleanEmail,
        password: rawPassword,
        allowedRoutes,
      });

      res.status(201).json({
        success: true,
        message: 'Staff Admin created in database.',
        staff: {
          id,
          email: cleanEmail,
          name: cleanName,
          role: 'CUSTOM_ADMIN',
          allowedRoutes,
          createdAt: now,
        },
        mailSent: mailRes.success,
        mailError: mailRes.error || null,
      });
    } catch (error: any) {
      console.error('[Create Staff Error]', error);
      res.status(500).json({ success: false, message: error?.message || 'Failed to create staff admin.' });
    }
  }

  /**
   * SUPER_ADMIN: Update Staff Admin name, module permissions, or password
   */
  static async updateStaff(req: AuthRequest, res: Response) {
    try {
      const targetId = String(req.params.id || '').trim();
      const targetRes = await db.query('SELECT * FROM users WHERE id = $1', [targetId]);
      const target = targetRes.rows[0];
      if (!target) {
        return res.status(404).json({ success: false, message: 'Staff admin account not found.' });
      }
      if (String(target.role).toUpperCase() === 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Use Super Admin credentials update for the root account.' });
      }

      const cleanName = req.body?.name ? String(req.body.name).trim() : target.name;
      const allowedRoutes = Array.isArray(req.body?.allowedRoutes)
        ? Array.from(new Set(['/admin', ...req.body.allowedRoutes.map((r: any) => String(r || '').trim()).filter(Boolean)]))
        : parseAllowedRoutes(target.allowed_routes_json, target.role);

      const rawNewPass = req.body?.password ? String(req.body.password).trim() : '';
      let nextHash = target.password_hash;
      if (rawNewPass) {
        if (rawNewPass.length < 6) {
          return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
        }
        nextHash = await bcrypt.hash(rawNewPass, 10);
      }

      const now = new Date().toISOString();
      await db.query(
        `UPDATE users SET name = $1, allowed_routes_json = $2, password_hash = $3, updated_at = $4 WHERE id = $5`,
        [cleanName, JSON.stringify(allowedRoutes), nextHash, now, targetId]
      );

      let mailSent = false;
      if (rawNewPass) {
        const mailRes = await sendMail('staff_admin_created', {
          to: target.email,
          name: cleanName,
          email: target.email,
          password: rawNewPass,
          allowedRoutes,
        });
        mailSent = mailRes.success;
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'UPDATE_STAFF_ADMIN', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'SUPER_ADMIN',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Updated staff admin ${target.email} (${allowedRoutes.length} modules${rawNewPass ? ', password reset' : ''}).`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({
        success: true,
        message: 'Staff Admin updated successfully.',
        staff: {
          id: target.id,
          email: target.email,
          name: cleanName,
          role: target.role,
          allowedRoutes,
          updatedAt: now,
        },
        mailSent,
      });
    } catch (error: any) {
      console.error('[Update Staff Error]', error);
      res.status(500).json({ success: false, message: error?.message || 'Failed to update staff admin.' });
    }
  }

  /**
   * SUPER_ADMIN: Delete/revoke a Staff Admin account
   */
  static async deleteStaff(req: AuthRequest, res: Response) {
    try {
      const targetId = String(req.params.id || '').trim();
      const targetRes = await db.query('SELECT id, email, role FROM users WHERE id = $1', [targetId]);
      const target = targetRes.rows[0];
      if (!target) {
        return res.status(404).json({ success: false, message: 'Staff admin account not found.' });
      }
      if (String(target.role).toUpperCase() === 'SUPER_ADMIN' || target.id === req.user?.userId) {
        return res.status(403).json({ success: false, message: 'Cannot delete the active Super Admin root account.' });
      }

      await db.query('DELETE FROM users WHERE id = $1', [targetId]);
      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'REVOKE_STAFF_ADMIN', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'SUPER_ADMIN',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Revoked and deleted staff admin ${target.email}.`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: `Staff admin ${target.email} deleted.` });
    } catch (error: any) {
      console.error('[Delete Staff Error]', error);
      res.status(500).json({ success: false, message: 'Failed to delete staff admin.' });
    }
  }

  /**
   * SUPER_ADMIN: Update canonical Super Admin email & password in PostgreSQL
   */
  static async updateSuperCredentials(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const newEmail = String(req.body?.email || '').trim().toLowerCase();
      const currentPassword = String(req.body?.currentPassword || '').trim();
      const newPassword = String(req.body?.newPassword || '').trim();

      if (!newEmail || !currentPassword) {
        return res.status(400).json({ success: false, message: 'Email and current password are required.' });
      }
      if (newPassword && newPassword.length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
      }

      const userRes = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
      const user = userRes.rows[0];
      if (!user || String(user.role).toUpperCase() !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden: Only Super Admin can update root credentials.' });
      }
      if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }

      const clash = await db.query('SELECT id FROM users WHERE LOWER(email) = $1 AND id != $2', [newEmail, userId]);
      if (clash.rows.length > 0) {
        return res.status(409).json({ success: false, message: `Email ${newEmail} is already assigned to another account.` });
      }

      const nextHash = newPassword ? await bcrypt.hash(newPassword, 10) : user.password_hash;
      const now = new Date().toISOString();
      await db.query(
        `UPDATE users SET email = $1, password_hash = $2, must_change_password = 0, updated_at = $3 WHERE id = $4`,
        [newEmail, nextHash, now, userId]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', 'UPDATE_SUPER_ADMIN_CREDENTIALS', $5, $6)`,
        [`audit_${Date.now()}`, now, user.id, user.name, `Super Admin credentials updated in PostgreSQL for ${newEmail}.`, req.ip || '127.0.0.1']
      );

      const token = signToken({
        userId: user.id,
        email: newEmail,
        role: user.role,
        name: user.name,
      });

      res.json({
        success: true,
        message: 'Super Admin credentials updated in PostgreSQL.',
        token,
        user: {
          id: user.id,
          email: newEmail,
          role: user.role,
          name: user.name,
          allowedRoutes: parseAllowedRoutes(user.allowed_routes_json, user.role),
        },
      });
    } catch (error: any) {
      console.error('[Update Super Credentials Error]', error);
      res.status(500).json({ success: false, message: error?.message || 'Failed to update Super Admin credentials.' });
    }
  }
}
