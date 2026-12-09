import { Response } from 'express';
import QRCode from 'qrcode';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { createQrPassPayload } from '../utils/qrChecksum';
import { ENV } from '../config/env';
import { uploadFile } from '../services/storage.service';
import { sendMail } from '../services/mail.service';

export class PaymentsController {
  /**
   * Calculate Fee
   */
  static async calculateFee(req: AuthRequest, res: Response) {
    try {
      const { categoryCode } = req.body;

      const feeRes = await db.query('SELECT * FROM fee_structures WHERE code = $1', [
        categoryCode?.toUpperCase(),
      ]);
      const fee = feeRes.rows[0];
      if (!fee) {
        return res.status(404).json({ success: false, message: 'Fee category not found.' });
      }

      // Early bird cut-off: 20 June 2027
      const earlyBirdCutoff = new Date('2027-06-20T23:59:59+05:30').getTime();
      const isEarlyBird = Date.now() <= earlyBirdCutoff;
      const amount = isEarlyBird ? fee.early_inr : fee.regular_inr;

      res.json({
        success: true,
        categoryCode: fee.code,
        categoryName: fee.category,
        earlyInr: fee.early_inr,
        regularInr: fee.regular_inr,
        isEarlyBird,
        finalAmount: amount,
      });
    } catch (error: any) {
      console.error('[PaymentsController.calculateFee Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to calculate fee.' });
    }
  }

  /**
   * Initiate Payment Proof Submission (Supports multipart file upload or data URL)
   */
  static async initiatePayment(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      if (!delegateId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const { categoryCode, paymentMode, transactionId, screenshotUrl } = req.body;
      const uploadedFile = req.file;

      const feeRes = await db.query('SELECT * FROM fee_structures WHERE code = $1', [
        categoryCode?.toUpperCase(),
      ]);
      const fee = feeRes.rows[0];
      if (!fee) {
        return res.status(400).json({ success: false, message: 'Invalid fee category.' });
      }

      const isEarlyBird = Date.now() <= new Date('2027-06-20T23:59:59+05:30').getTime();
      const amount = isEarlyBird ? fee.early_inr : fee.regular_inr;

      const existingRes = await db.query('SELECT * FROM registrations WHERE delegate_id = $1', [
        delegateId,
      ]);
      const existing = existingRes.rows[0];
      if (existing && existing.payment_status === 'VERIFIED') {
        return res.status(400).json({
          success: false,
          message: 'Payment already verified and confirmed for this delegate.',
        });
      }

      const regId = existing
        ? existing.id
        : `REG-2027-${String(Math.floor(100 + Math.random() * 900))}${Date.now().toString(36).slice(-2).toUpperCase()}`;
      const now = new Date().toISOString();
      const txnRef = transactionId || `TXN_${Date.now()}`;

      let screenshotUrlStored: string | null = screenshotUrl || existing?.payment_screenshot || null;
      if (uploadedFile) {
        const blob = await uploadFile(uploadedFile.buffer, uploadedFile.originalname, uploadedFile.mimetype);
        screenshotUrlStored = blob.url;
      }

      if (existing) {
        await db.query(
          `UPDATE registrations SET
             category_code = $1, category_name = $2, is_early_bird = $3,
             base_fee = $4, amount_paid = $5, payment_mode = $6, phonepe_txn_id = $7,
             payment_screenshot = $8, payment_status = 'PENDING_VERIFICATION', updated_at = $9
           WHERE id = $10`,
          [
            fee.code,
            fee.category,
            isEarlyBird ? 1 : 0,
            amount,
            amount,
            paymentMode || 'UPI_QR',
            txnRef,
            screenshotUrlStored,
            now,
            regId,
          ]
        );
      } else {
        await db.query(
          `INSERT INTO registrations (
             id, delegate_id, category_code, category_name, is_early_bird,
             base_fee, amount_paid, payment_status, payment_mode, phonepe_txn_id,
             payment_screenshot, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING_VERIFICATION', $8, $9, $10, $11, $12)`,
          [
            regId,
            delegateId,
            fee.code,
            fee.category,
            isEarlyBird ? 1 : 0,
            amount,
            amount,
            paymentMode || 'UPI_QR',
            txnRef,
            screenshotUrlStored,
            now,
            now,
          ]
        );
      }

      res.json({
        success: true,
        message:
          'Payment proof submitted successfully. Status is Pending Verification. Delegate pass will be unlocked upon admin approval.',
        registrationId: regId,
        amount,
        paymentStatus: 'PENDING_VERIFICATION',
      });
    } catch (error: any) {
      console.error('[PaymentsController.initiatePayment Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to initiate payment.' });
    }
  }

  /**
   * Admin Approve/Verify Payment (Explicit Admin Action + Email Notification)
   */
  static async verifyPayment(req: AuthRequest, res: Response) {
    try {
      const { registrationId, paymentMode, note } = req.body;
      if (!registrationId) {
        return res.status(400).json({ success: false, message: 'registrationId is required.' });
      }

      const regRes = await db.query('SELECT * FROM registrations WHERE id = $1', [registrationId]);
      const reg = regRes.rows[0];
      if (!reg) {
        return res.status(404).json({ success: false, message: 'Registration record not found.' });
      }

      const now = new Date().toISOString();
      const receiptNumber =
        reg.receipt_number ||
        `INV-ETIMS-2027-${registrationId.replace(/[^0-9]/g, '') || String(Math.floor(1000 + Math.random() * 9000))}`;
      const bankRefNo = reg.bank_ref_no || reg.phonepe_txn_id || `HDFC${Math.floor(10000000 + Math.random() * 90000000)}`;
      const verifiedBy = req.user?.name || 'Staff Admin';

      const qrPayload = reg.qr_payload || createQrPassPayload(registrationId);

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        errorCorrectionLevel: 'H',
        margin: 2,
        width: 256,
        color: {
          dark: '#0B1F3A',
          light: '#FFFFFF',
        },
      });

      await db.query(
        `UPDATE registrations SET
           payment_status = 'VERIFIED',
           payment_mode = COALESCE($1, payment_mode),
           bank_ref_no = $2,
           paid_at = COALESCE(paid_at, $3),
           receipt_number = $4,
           qr_payload = $5,
           verification_note = COALESCE($6, verification_note),
           verified_by = $7,
           updated_at = $8
         WHERE id = $9`,
        [
          paymentMode || reg.payment_mode || 'UPI_QR',
          bankRefNo,
          now,
          receiptNumber,
          qrPayload,
          note || null,
          verifiedBy,
          now,
          registrationId,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'PAYMENT_VERIFIED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          verifiedBy,
          req.user?.role || 'SUPER_ADMIN',
          `Payment verified for registration ${registrationId}. Receipt: ${receiptNumber}`,
          req.ip || '127.0.0.1',
        ]
      );

      const updatedRes = await db.query('SELECT * FROM registrations WHERE id = $1', [registrationId]);
      const updated = updatedRes.rows[0];

      const userRes = await db.query(
        `SELECT u.email, u.name, dp.email as profile_email, dp.full_name as profile_name
         FROM users u
         LEFT JOIN delegate_profiles dp ON dp.delegate_id = u.id
         WHERE u.id = $1`,
        [updated.delegate_id]
      );
      const user = userRes.rows[0];
      const recipientEmail = user?.email || user?.profile_email;
      const recipientName = user?.name || user?.profile_name || 'Delegate';

      let mailResult: { success: boolean; error?: string } = { success: false };
      if (recipientEmail) {
        mailResult = await sendMail('payment_approved', {
          to: recipientEmail,
          delegateId: updated.delegate_id,
          registrationId,
          receiptNumber,
          name: recipientName,
          transactionId: bankRefNo,
          amount: updated.amount_paid,
          paymentMethod: updated.payment_mode || 'UPI / Bank Transfer',
          paymentDate: new Date(now).toLocaleDateString('en-IN', { dateStyle: 'medium' }),
          note: note || undefined,
        });
      }

      res.json({
        success: true,
        message: 'Payment verified and confirmed successfully! Delegate pass unlocked.',
        registration: updated,
        qrDataUrl,
        emailSent: mailResult.success,
        emailError: mailResult.error,
      });
    } catch (error: any) {
      console.error('[PaymentsController.verifyPayment Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to verify payment.' });
    }
  }

  /**
   * Admin Reject / Mark Not Verified Payment
   */
  static async rejectPayment(req: AuthRequest, res: Response) {
    try {
      const { registrationId, reason } = req.body;
      const regRes = await db.query('SELECT * FROM registrations WHERE id = $1', [registrationId]);
      const reg = regRes.rows[0];
      if (!reg) {
        return res.status(404).json({ success: false, message: 'Registration record not found.' });
      }

      const now = new Date().toISOString();
      await db.query(
        `UPDATE registrations SET payment_status = 'REJECTED', verification_note = COALESCE($1, verification_note), verified_by = $2, updated_at = $3 WHERE id = $4`,
        [reason || null, req.user?.name || 'Staff Admin', now, registrationId]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'PAYMENT_REJECTED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Staff Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Payment rejected for registration ${registrationId}. Reason: ${reason || 'Incorrect proof'}`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: 'Payment marked as rejected. Delegate can resubmit proof.' });
    } catch (error: any) {
      console.error('[PaymentsController.rejectPayment Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to reject payment.' });
    }
  }

  /**
   * Get current delegate's registration and QR pass
   */
  static async getMyRegistration(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      const regRes = await db.query('SELECT * FROM registrations WHERE delegate_id = $1', [delegateId]);
      const reg = regRes.rows[0];

      if (!reg) {
        return res.json({ success: true, registration: null });
      }

      let qrDataUrl = null;
      if (reg.qr_payload) {
        qrDataUrl = await QRCode.toDataURL(reg.qr_payload, {
          errorCorrectionLevel: 'H',
          margin: 2,
          width: 256,
          color: {
            dark: '#0B1F3A',
            light: '#FFFFFF',
          },
        });
      }

      res.json({
        success: true,
        registration: reg,
        qrDataUrl,
      });
    } catch (error: any) {
      console.error('[PaymentsController.getMyRegistration Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch registration.' });
    }
  }

  /**
   * List all registrations (Staff Admin only)
   */
  static async listRegistrations(_req: AuthRequest, res: Response) {
    try {
      const registrationsRes = await db.query(`
        SELECT r.*, u.name as delegate_name, u.email as delegate_email, u.mobile as delegate_mobile,
               dp.institution as delegate_institution
        FROM registrations r
        LEFT JOIN users u ON r.delegate_id = u.id
        LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
        ORDER BY r.created_at DESC
      `);
      const registrations = registrationsRes.rows;

      const isPaid = (s: string) => s === 'VERIFIED' || s === 'SUCCESS' || s === 'paid';
      const totalCollected = registrations
        .filter((r) => isPaid(r.payment_status))
        .reduce((sum, r) => sum + (Number(r.amount_paid) || 0), 0);

      const paidCount = registrations.filter((r) => isPaid(r.payment_status)).length;

      res.json({
        success: true,
        count: registrations.length,
        metrics: {
          totalCollected,
          paidCount,
          pendingCount: registrations.length - paidCount,
        },
        registrations,
      });
    } catch (error: any) {
      console.error('[PaymentsController.listRegistrations Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to list registrations.' });
    }
  }
}
