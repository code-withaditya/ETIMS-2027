import crypto from 'crypto';
import { getDb } from '../db/databaseMongo';
import { sendEtimsOtpEmail, sendEtimsConfirmationEmail } from '../utils/email';

export class EtimsOtpController {
  // POST /api/etims/send-otp
  static async sendOtp(req: any, res: any) {
    try {
      const { email, purpose } = req.body;
      if (!email || typeof email !== 'string') {
        return res.status(400).json({ success: false, message: 'Valid email address is required.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanPurpose = (purpose || 'general').trim();
      const db = getDb();
      const otpsCollection = db.collection('etims_otps');

      // Check 60-second cooldown per email/purpose
      const existingRecord = await otpsCollection.findOne({ email: cleanEmail, purpose: cleanPurpose });
      const now = Date.now();
      if (existingRecord && existingRecord.created_at) {
        const elapsedSeconds = Math.floor((now - existingRecord.created_at) / 1000);
        if (elapsedSeconds < 60) {
          const remaining = 60 - elapsedSeconds;
          return res.status(429).json({
            success: false,
            message: `Please wait ${remaining} seconds before requesting another verification code.`
          });
        }
      }

      // Generate secure 6-digit OTP
      const rawOtp = crypto.randomInt(100000, 999999).toString();
      // Hash OTP before saving
      const salt = crypto.randomBytes(16).toString('hex');
      const otpHash = crypto.pbkdf2Sync(rawOtp, salt, 10000, 32, 'sha256').toString('hex') + ':' + salt;

      const expiresAt = now + 5 * 60 * 1000; // 5 minutes validity

      await otpsCollection.updateOne(
        { email: cleanEmail, purpose: cleanPurpose },
        {
          $set: {
            email: cleanEmail,
            purpose: cleanPurpose,
            otp_hash: otpHash,
            expires_at: expiresAt,
            attempts: 0,
            created_at: now
          }
        },
        { upsert: true }
      );

      // Send via Brevo
      const emailSent = await sendEtimsOtpEmail(cleanEmail, rawOtp, cleanPurpose);
      const messageId = `etims_otp_${Date.now()}`;

      if (!emailSent) {
        return res.status(500).json({
          success: false,
          message: 'Failed to dispatch OTP email via Brevo service.'
        });
      }

      return res.json({
        success: true,
        messageId,
        message: `OTP successfully sent to ${cleanEmail}. Valid for 5 minutes.`
      });
    } catch (err: any) {
      console.error('[EtimsOtpController.sendOtp Error]:', err);
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  // POST /api/etims/verify-otp
  static async verifyOtp(req: any, res: any) {
    try {
      const { email, otp, referenceId, purpose, actionTitle, details } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ success: false, message: 'Email and OTP code are required.' });
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanOtp = otp.trim();
      const cleanPurpose = (purpose || 'general').trim();
      const db = getDb();
      const otpsCollection = db.collection('etims_otps');

      const record = await otpsCollection.findOne({ email: cleanEmail, purpose: cleanPurpose });
      const now = Date.now();

      if (!record) {
        return res.status(400).json({ success: false, message: 'No active OTP request found for this email and purpose.' });
      }

      // Check expiry (5 mins)
      if (record.expires_at < now) {
        await otpsCollection.deleteOne({ _id: record._id });
        return res.status(400).json({ success: false, message: 'Verification code has expired. Please request a new one.' });
      }

      // Check attempts (max 5)
      if (record.attempts >= 5) {
        await otpsCollection.deleteOne({ _id: record._id });
        return res.status(429).json({ success: false, message: 'Maximum verification attempts exceeded. Please request a new OTP.' });
      }

      // Verify hash
      const [hashPart, saltPart] = record.otp_hash.split(':');
      const testHash = crypto.pbkdf2Sync(cleanOtp, saltPart, 10000, 32, 'sha256').toString('hex');

      if (testHash !== hashPart) {
        // Increment attempts
        await otpsCollection.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
        const remainingAttempts = 5 - (record.attempts + 1);
        return res.status(400).json({
          success: false,
          message: `Invalid verification code. ${remainingAttempts} attempt(s) remaining.`
        });
      }

      // Successful verification -> Delete/consume OTP immediately
      await otpsCollection.deleteOne({ _id: record._id });

      // Send confirmation email if actionTitle is provided
      let confirmationId = `ETIMS-CONF-${Math.floor(100000 + Math.random() * 900000)}`;
      if (actionTitle) {
        const confResult = await sendEtimsConfirmationEmail({
          toEmail: cleanEmail,
          actionTitle: actionTitle || 'ETIMS Action Verification',
          referenceId: referenceId || `REF-${Date.now()}`,
          details: details || 'Your secure verification was completed successfully.'
        });
        if (confResult.success) {
          confirmationId = confResult.confirmationId;
        }
      }

      return res.json({
        success: true,
        confirmationId,
        message: 'OTP verified successfully and confirmation dispatched.'
      });
    } catch (err: any) {
      console.error('[EtimsOtpController.verifyOtp Error]:', err);
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
