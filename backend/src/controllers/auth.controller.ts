import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { db } from '../db/database';
import { signToken } from '../utils/jwt';
import { issueOtp, verifyOtp } from '../utils/otp';
import { AuthRequest } from '../middleware/auth.middleware';
import { MailService } from '../services/mail.service';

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
  const bytes = [];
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

function generateTotpToken(secret: string, windowTime = 30, digits = 6): string {
  try {
    const key = base32Decode(secret);
    const counter = Math.floor(Date.now() / 1000 / windowTime);
    const buffer = Buffer.alloc(8);
    for (let i = 7; i >= 0; i--) {
      buffer[i] = counter & 0xff;
      // @ts-ignore
      counter = counter >> 8;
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
  } catch (e) {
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
    // Check current time step and +/- 1 window (90s tolerance)
    const now = Math.floor(Date.now() / 1000);
    for (const offset of [0, -30, 30]) {
      const targetTime = (now + offset) * 1000;
      // temporarily mock Date.now for step
      const originalNow = Date.now;
      Date.now = () => targetTime;
      const expected = generateTotpToken(secret);
      Date.now = originalNow;
      if (expected && expected === cleanToken) {
        return true;
      }
    }
    return false;
  }
};

// In-memory lockout tracking for staff
const failedStaffLogins: Record<string, { count: number; lockedUntil: number }> = {};

export class AuthController {
  /**
   * Staff Admin Login (Checks password and enforces TOTP if enabled)
   */
  static staffLogin(req: Request, res: Response) {
    const { email, password, totpCode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check Lockout
    const lockInfo = failedStaffLogins[cleanEmail];
    if (lockInfo && lockInfo.lockedUntil > Date.now()) {
      const waitSeconds = Math.ceil((lockInfo.lockedUntil - Date.now()) / 1000);
      return res.status(429).json({
        success: false,
        message: `Account is locked due to 5 consecutive failed attempts. Please wait ${waitSeconds} seconds.`
      });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ? AND role != ?').get(cleanEmail, 'DELEGATE') as any;

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      if (!failedStaffLogins[cleanEmail]) {
        failedStaffLogins[cleanEmail] = { count: 1, lockedUntil: 0 };
      } else {
        failedStaffLogins[cleanEmail].count += 1;
      }

      if (failedStaffLogins[cleanEmail].count >= 5) {
        failedStaffLogins[cleanEmail].lockedUntil = Date.now() + 5 * 60 * 1000;
        return res.status(429).json({
          success: false,
          message: 'Account locked for 5 minutes due to 5 failed login attempts.'
        });
      }

      const remaining = 5 - failedStaffLogins[cleanEmail].count;
      return res.status(401).json({
        success: false,
        message: `Invalid credentials. ${remaining} attempt(s) remaining before account lockout.`
      });
    }

    // Check if TOTP is enabled for this admin
    if (user.totp_enabled === 1) {
      if (!totpCode) {
        return res.status(200).json({
          success: false,
          requiresTotp: true,
          message: 'Multi-Factor Authentication code is required.'
        });
      }

      const isValidTotp = authenticator.check(totpCode.trim(), user.totp_secret);
      if (!isValidTotp) {
        return res.status(401).json({
          success: false,
          requiresTotp: true,
          message: 'Invalid authenticator code. Please check your app and re-enter.'
        });
      }
    }

    // Reset failed counter
    delete failedStaffLogins[cleanEmail];

    // Log to Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'STAFF_LOGIN', 'Staff logged into CMS dashboard with 2FA.', ?)
    `).run(
      `audit_${Date.now()}`,
      new Date().toISOString(),
      user.id,
      user.name,
      user.role,
      req.ip || '127.0.0.1'
    );

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    });

    res.json({
      success: true,
      message: 'Staff authenticated successfully.',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      }
    });
  }

  /**
   * TOTP Setup (Generate QR code for Authenticator app)
   */
  static async setupTotp(req: AuthRequest, res: Response) {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const user = db.prepare('SELECT email FROM users WHERE id = ?').get(userId) as any;
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const tempSecret = authenticator.generateSecret();
    const otpauth = authenticator.keyuri(user.email, 'ETIMS 2027 Admin', tempSecret);
    const qrCodeUrl = await QRCode.toDataURL(otpauth);

    db.prepare('UPDATE users SET totp_temp_secret = ? WHERE id = ?').run(tempSecret, userId);

    res.json({
      success: true,
      secret: tempSecret,
      qrCodeUrl
    });
  }

  /**
   * Enable TOTP after verifying first code
   */
  static enableTotp(req: AuthRequest, res: Response) {
    const userId = req.user?.userId;
    const { token } = req.body;

    if (!userId || !token) {
      return res.status(400).json({ success: false, message: 'Verification token is required.' });
    }

    const user = db.prepare('SELECT totp_temp_secret FROM users WHERE id = ?').get(userId) as any;
    if (!user || !user.totp_temp_secret) {
      return res.status(400).json({ success: false, message: 'Please initialize TOTP setup first.' });
    }

    const isValid = authenticator.check(token.trim(), user.totp_temp_secret);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid verification code. Please try again.' });
    }

    db.prepare(`
      UPDATE users SET totp_secret = totp_temp_secret, totp_enabled = 1, totp_temp_secret = NULL WHERE id = ?
    `).run(userId);

    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'TOTP_ENABLED', 'Enabled 2FA authenticator security.', ?)
    `).run(
      `audit_${Date.now()}`,
      new Date().toISOString(),
      userId,
      req.user?.name || 'Staff',
      req.user?.role || 'SUPER_ADMIN',
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, message: 'Multi-factor authentication (TOTP) successfully enabled.' });
  }

  static disableTotp(req: AuthRequest, res: Response) {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL, totp_temp_secret = NULL WHERE id = ?').run(userId);

    res.json({ success: true, message: 'Multi-factor authentication disabled.' });
  }

  static getTotpStatus(req: AuthRequest, res: Response) {
    const userId = req.user?.userId;
    const user = db.prepare('SELECT totp_enabled FROM users WHERE id = ?').get(userId) as any;
    res.json({ success: true, enabled: user ? user.totp_enabled === 1 : false });
  }

  /**
   * Request Email OTP (Mandatory Email check)
   */
  static async requestOtp(req: Request, res: Response) {
    const { identifier, name } = req.body;
    if (!identifier || !identifier.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email address is required for OTP verification.' });
    }

    const cleanEmail = identifier.trim().toLowerCase();
    try {
      const otp = await issueOtp(cleanEmail);
      await MailService.sendRegistrationOtp(cleanEmail, name || 'Delegate', otp);

      res.json({
        success: true,
        message: `Email verification OTP successfully sent to ${cleanEmail}.`
      });
    } catch (error: any) {
      console.error('[Request OTP Error]', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to generate or send OTP.' });
    }
  }

  // requestLoginOtp removed per direct email/password sign-in update.

  static async requestPasswordResetOtp(req: Request, res: Response) {
    console.log('[Password Reset] Incoming request body keys:', Object.keys(req.body || {}), 'body:', req.body);
    const emailInput = req.body?.email || req.body?.identifier || req.body?.data?.email || req.body?.emailAddress;
    const cleanEmail = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';

    if (!cleanEmail) {
      return res.status(400).json({ success: false, message: 'Email address is required in request body (e.g. {"email": "..."}).' });
    }

    const userRes = await db.query('SELECT name FROM users WHERE LOWER(email) = $1 OR mobile = $1', [cleanEmail]);
    const user = userRes.rows[0];

    if (!user) {
      return res.status(404).json({ success: false, message: `No account found with email or mobile: ${cleanEmail}` });
    }
    
    try {
      const otp = await issueOtp(cleanEmail);
      await MailService.sendForgotPasswordOtp(cleanEmail, (user as any)?.name || 'Delegate', otp);

      res.json({
        success: true,
        message: `Password reset OTP successfully sent to ${cleanEmail}.`
      });
    } catch (error: any) {
      console.error('[Password Reset OTP Error]', error);
      res.status(500).json({
        success: false,
        message: `Failed to send password reset email: ${error.message || 'SMTP connection error'}`
      });
    }
  }

  /**
   * Verify OTP
   */
  static async checkOtp(req: Request, res: Response) {
    const { identifier, otp } = req.body;
    if (!identifier || !otp) {
      return res.status(400).json({ success: false, message: 'Identifier and OTP code are required.' });
    }

    const result = await verifyOtp(identifier, otp);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({ success: true, message: 'OTP verified successfully.' });
  }

  /**
   * Delegate Signup
   */
  static async delegateSignup(req: Request, res: Response) {
    const { email, mobile, password, name, otp } = req.body;

    if (!email || !mobile || !password || !name) {
      return res.status(400).json({ success: false, message: 'Full name, email, mobile, and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    // Verify OTP if provided
    if (otp) {
      const otpRes = await verifyOtp(cleanEmail, otp);
      if (!otpRes.success) {
        return res.status(400).json(otpRes);
      }
    }

    // Check existing
    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR mobile = ?').get(cleanEmail, cleanMobile);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email or mobile already exists.' });
    }

    const delegateId = `del_${Date.now()}`;
    const pwdHash = bcrypt.hashSync(password, 10);
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'DELEGATE', ?, 1, ?, ?)
    `).run(
      delegateId,
      cleanEmail,
      cleanMobile,
      pwdHash,
      name.trim(),
      now,
      now
    );

    const token = signToken({
      userId: delegateId,
      email: cleanEmail,
      role: 'DELEGATE',
      name: name.trim()
    });

    // Send welcome / registration success email
    MailService.sendRegistrationSuccess(cleanEmail, {
      delegateId,
      name: name.trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      category: 'Registered Delegate',
      institution: 'NSIT Bihta Delegate'
    }).catch(err => console.error('[Registration Email Error]', err));

    res.status(201).json({
      success: true,
      message: 'Delegate account created successfully.',
      token,
      user: {
        id: delegateId,
        email: cleanEmail,
        mobile: cleanMobile,
        role: 'DELEGATE',
        name: name.trim()
      }
    });
  }

  /**
   * Delegate Login
   */
  static delegateLogin(req: Request, res: Response) {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Identifier and password are required.' });
    }

    const cleanId = identifier.trim().toLowerCase();

    const user = db.prepare(`
      SELECT * FROM users
      WHERE (LOWER(email) = ? OR mobile = ?) AND role = 'DELEGATE'
    `).get(cleanId, cleanId) as any;

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please verify your email/mobile and password.' });
    }

    // Check if profile exists
    const profile = db.prepare('SELECT * FROM delegate_profiles WHERE delegate_id = ?').get(user.id);

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: 'DELEGATE',
      name: user.name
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
        hasProfile: !!profile
      }
    });
  }

  /**
   * Reset Password (Forgot Password)
   */
  static async resetPassword(req: Request, res: Response) {
    const { identifier, otp, newPassword } = req.body;

    if (!identifier || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Identifier, OTP code, and new password are required.' });
    }

    const cleanId = identifier.trim().toLowerCase();
    const otpRes = await verifyOtp(cleanId, otp);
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
      user.id
    ]);

    res.json({ success: true, message: 'Password reset successfully. You may now log in.' });
  }

  /**
   * Current Authenticated User Info
   */
  static me(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const user = db.prepare('SELECT id, email, mobile, role, name, created_at FROM users WHERE id = ?').get(req.user.userId) as any;
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let profile = null;
    if (user.role === 'DELEGATE') {
      profile = db.prepare('SELECT * FROM delegate_profiles WHERE delegate_id = ?').get(user.id);
    }

    res.json({
      success: true,
      user,
      profile
    });
  }
}
