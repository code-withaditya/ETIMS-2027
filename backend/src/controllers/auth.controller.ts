import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/databaseMongo';
import { signToken } from '../utils/jwt';
import { issueOtp, verifyOtp } from '../utils/otp';
import { AuthRequest } from '../middleware/auth.middleware';

// In-memory lockout tracking for staff
const failedStaffLogins: Record<string, { count: number; lockedUntil: number }> = {};

export class AuthController {
  static async staffLogin(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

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

      const db = getDb();
      const user = await db.collection('users').findOne({ email: cleanEmail, role: { $ne: 'DELEGATE' } });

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

      // Reset failed counter
      delete failedStaffLogins[cleanEmail];

      // Log to Audit Log
      await db.collection('audit_logs').insertOne({
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        user_id: user.id,
        user_name: user.name,
        role: user.role,
        action: 'STAFF_LOGIN',
        details: 'Staff logged into CMS dashboard.',
        ip_address: req.ip || '127.0.0.1'
      });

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
    } catch (error: any) {
      console.error('[staffLogin Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  static requestOtp(req: Request, res: Response) {
    const { identifier } = req.body;
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Email or mobile number is required.' });
    }

    const demoOtp = issueOtp(identifier);

    res.json({
      success: true,
      message: `OTP sent successfully to ${identifier}.`,
      demoOtp
    });
  }

  static checkOtp(req: Request, res: Response) {
    const { identifier, otp } = req.body;
    if (!identifier || !otp) {
      return res.status(400).json({ success: false, message: 'Identifier and OTP code are required.' });
    }

    const result = verifyOtp(identifier, otp);
    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({ success: true, message: 'OTP verified successfully.' });
  }

  static async delegateSignup(req: Request, res: Response) {
    try {
      const { email, mobile, password, name, otp } = req.body;

      if (!email || !mobile || !password || !name) {
        return res.status(400).json({ success: false, message: 'Full name, email, mobile, and password are required.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanMobile = mobile.trim();

      if (otp) {
        const otpRes = verifyOtp(cleanEmail, otp);
        if (!otpRes.success) {
          return res.status(400).json(otpRes);
        }
      }

      const db = getDb();
      const existing = await db.collection('users').findOne({
        $or: [{ email: cleanEmail }, { mobile: cleanMobile }]
      });

      if (existing) {
        return res.status(400).json({ success: false, message: 'User with this email or mobile already exists.' });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const userId = `usr_del_${Date.now()}`;
      const now = new Date().toISOString();

      await db.collection('users').insertOne({
        id: userId,
        email: cleanEmail,
        mobile: cleanMobile,
        password_hash: passwordHash,
        role: 'DELEGATE',
        name: name.trim(),
        is_verified: otp ? 1 : 0,
        created_at: now,
        updated_at: now
      });

      await db.collection('delegate_profiles').insertOne({
        delegate_id: userId,
        full_name: name.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        delegate_type: 'UG_PG',
        institution: '',
        department: '',
        designation: '',
        id_card_number: '',
        year_of_study: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        gender: '',
        dietary_preference: '',
        is_complete: 0,
        created_at: now,
        updated_at: now
      });

      const token = signToken({
        userId,
        email: cleanEmail,
        role: 'DELEGATE',
        name: name.trim()
      });

      res.status(201).json({
        success: true,
        message: 'Delegate account registered successfully.',
        token,
        user: {
          id: userId,
          email: cleanEmail,
          role: 'DELEGATE',
          name: name.trim()
        }
      });
    } catch (error: any) {
      console.error('[delegateSignup Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  static async delegateLogin(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const db = getDb();
      const user = await db.collection('users').findOne({ email: cleanEmail, role: 'DELEGATE' });

      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const token = signToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      });

      res.json({
        success: true,
        message: 'Delegate logged in successfully.',
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name
        }
      });
    } catch (error: any) {
      console.error('[delegateLogin Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  static async getCurrentUser(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Unauthorized.' });
      }

      const db = getDb();
      const user = await db.collection('users').findOne({ id: req.user.userId });

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      let profile = null;
      if (user.role === 'DELEGATE') {
        profile = await db.collection('delegate_profiles').findOne({ delegate_id: user.id });
      }

      res.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          name: user.name,
          is_verified: user.is_verified,
          profile: profile || null
        }
      });
    } catch (error: any) {
      console.error('[getCurrentUser Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal Server Error' });
    }
  }

  static async me(req: AuthRequest, res: Response) {
    return AuthController.getCurrentUser(req, res);
  }

  static async resetPassword(req: Request, res: Response) {
    res.json({ success: true, message: 'Password reset link sent.' });
  }
}
