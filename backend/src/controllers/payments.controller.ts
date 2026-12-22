import { Response } from 'express';
import crypto from 'crypto';
import QRCode from 'qrcode';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { createQrPassPayload } from '../utils/qrChecksum';
import { ENV } from '../config/env';
import { uploadFile } from '../services/storage.service';
import { sendMail } from '../services/mail.service';
import { generateReceiptPdfBuffer } from '../utils/receiptPdf';
import { generatePassPdfBuffer } from '../utils/passPdf';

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
   * Idempotent: repeat Idempotency-Key returns the existing record (200).
   * One active visible registration per delegate; UTR must be unique among visible non-rejected.
   * Repeat/same-key or same-UTR attempts are logged to blocked_attempts (DB-only, never shown in UI).
   */
  static async initiatePayment(req: AuthRequest, res: Response) {
    const client = await db.connect();
    try {
      const delegateId = req.user?.userId;
      if (!delegateId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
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

      const now = new Date().toISOString();
      const recordBlocked = async (reason: string, key: string | null, utr: string | null) => {
        await db.query(
          `INSERT INTO blocked_attempts (id, delegate_id, attempt_type, idempotency_key, utr_normalized, reason, created_at)
           VALUES ($1, $2, 'payment', $3, $4, $5, $6)`,
          [`block_${Date.now()}`, delegateId, key, utr, reason, now]
        );
        await db.query(
          `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
           VALUES ($1, $2, $3, $4, $5, 'DUPLICATE_BLOCKED', $6, $7)`,
          [
            `audit_${Date.now()}`,
            now,
            delegateId,
            req.user?.name || 'Delegate',
            req.user?.role || 'DELEGATE',
            `Blocked duplicate payment attempt for delegate ${delegateId}: ${reason}. Key: ${key || 'none'}, UTR: ${utr || 'none'}`,
            req.ip || '127.0.0.1',
          ]
        );
      };

      // Idempotency: if this key was already processed, return the existing record (blocked attempt).
      if (idempotencyKey) {
        const existingKeyRes = await db.query(
          'SELECT * FROM registrations_visible WHERE idempotency_key = $1',
          [idempotencyKey]
        );
        if (existingKeyRes.rows.length > 0) {
          const existing = existingKeyRes.rows[0];
          await recordBlocked('DUPLICATE_IDEMPOTENCY_KEY', idempotencyKey, null);
          return res.status(200).json({
            success: true,
            message: 'Payment proof already submitted for this request. Returning existing record.',
            registrationId: existing.id,
            amount: Number(existing.amount_paid),
            paymentStatus: existing.payment_status,
            idempotent: true,
          });
        }
      }

      // One active visible registration per delegate (not REJECTED/CANCELLED/DUPLICATE, not hidden).
      const activeRes = await db.query(
        `SELECT * FROM registrations_visible WHERE delegate_id = $1 AND payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE') ORDER BY created_at ASC LIMIT 1`,
        [delegateId]
      );
      if (activeRes.rows.length > 0) {
        const existing = activeRes.rows[0];
        // Normalize UTR to decide block reason
        const rawUtr = (transactionId || '').trim();
        const utrNormalized = rawUtr.toUpperCase() || null;
        if (utrNormalized && existing.utr_normalized && utrNormalized === existing.utr_normalized) {
          // Same UTR → hard block
          await recordBlocked('DUPLICATE_UTR', idempotencyKey || null, utrNormalized);
          return res.status(409).json({
            success: false,
            message: 'This UTR / transaction reference is already used by your existing registration.',
          });
        }
        // Different UTR while already having an active payment → possible real double payment
        await recordBlocked('POSSIBLE_REAL_DOUBLE_PAYMENT', idempotencyKey || null, utrNormalized || null);
        return res.status(409).json({
          success: false,
          message: 'A payment is already recorded for your registration.',
        });
      }

      // Normalize UTR: trim + uppercase. Must be unique among visible non-rejected records.
      const rawUtr = (transactionId || '').trim();
      const utrNormalized = rawUtr.toUpperCase() || null;

      if (utrNormalized) {
        const utrRes = await db.query(
          `SELECT id FROM registrations_visible WHERE utr_normalized = $1 AND payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE') LIMIT 1`,
          [utrNormalized]
        );
        if (utrRes.rows.length > 0) {
          await recordBlocked('DUPLICATE_UTR', idempotencyKey || null, utrNormalized);
          return res.status(409).json({
            success: false,
            message: 'This UTR / transaction reference is already used by another registration.',
          });
        }
      }

      await client.query('BEGIN');

      // Generate cryptographically secure random registration ID REG-ETIMS27-7KQ9M2XA
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const regId = `REG-ETIMS27-${randomHex}`;
      const txnRef = rawUtr || `TXN_${Date.now()}`;

      let screenshotUrlStored: string | null = screenshotUrl || null;
      if (uploadedFile) {
        const blob = await uploadFile(uploadedFile.buffer, uploadedFile.originalname, uploadedFile.mimetype);
        screenshotUrlStored = blob.url;
      }

      await db.query(
        `INSERT INTO registrations (
           id, delegate_id, category_code, category_name, is_early_bird,
           base_fee, amount_paid, payment_status, payment_mode, phonepe_txn_id,
           bank_ref_no, payment_screenshot, idempotency_key, utr_normalized,
           created_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING_VERIFICATION', $8, $9, $10, $11, $12, $13, $14, $15)`,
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
          txnRef,
          screenshotUrlStored,
          idempotencyKey || null,
          utrNormalized,
          now,
          now,
        ]
      );

      await client.query('COMMIT');

      res.json({
        success: true,
        message:
          'Payment proof submitted successfully. Status is Pending Verification. Delegate pass will be unlocked upon admin approval.',
        registrationId: regId,
        amount,
        paymentStatus: 'PENDING_VERIFICATION',
        idempotent: false,
      });
    } catch (error: any) {
      try { await client.query('ROLLBACK'); } catch { /* ignore rollback errors */ }
      console.error('[PaymentsController.initiatePayment Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to initiate payment.' });
    } finally {
      client.release();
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
      // Generate permanent sequential receipt number ETIMS27/REC/0001
      const countRecRes = await db.query('SELECT COUNT(*)::int as cnt FROM registrations WHERE receipt_number LIKE \'ETIMS27/REC/%\'');
      const nextRecSeq = (countRecRes.rows[0]?.cnt || 0) + 1;
      const receiptNumber = reg.receipt_number && !String(reg.receipt_number).startsWith('INV-')
        ? reg.receipt_number
        : `ETIMS27/REC/${String(nextRecSeq).padStart(4, '0')}`;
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
           receipt_number = COALESCE(receipt_number, $4),
           receipt_issued_at = COALESCE(receipt_issued_at, $3),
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

      // Auto-hide other pending duplicates of this delegate (is_hidden=true, audit-logged, no hard delete).
      await db.query(
        `UPDATE registrations SET is_hidden = true, hidden_reason = COALESCE(hidden_reason, 'DUPLICATE'), hidden_at = $2, verified_by = $3, updated_at = $2
         WHERE delegate_id = $1 AND id != $4 AND payment_status NOT IN ('VERIFIED','REJECTED','CANCELLED','DUPLICATE') AND is_hidden = false`,
        [updated.delegate_id, now, verifiedBy, registrationId]
      );
      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'DUPLICATE_HIDDEN_AUTO', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          verifiedBy,
          req.user?.role || 'SUPER_ADMIN',
          `Auto-hidden duplicate pending registrations for delegate ${updated.delegate_id} after verifying ${registrationId}`,
          req.ip || '127.0.0.1',
        ]
      );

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

       // Fire-and-forget email with attached Official PDF Receipt AND Entry Pass PDF: do not wait for delivery before responding.
      const mailPromise = (async () => {
        if (!recipientEmail) return { success: false };
        try {
          const attachments: Array<{ filename: string; content: Buffer }> = [];
          try {
            const pdfBuffer = await generateReceiptPdfBuffer(registrationId);
            attachments.push({ filename: `ETIMS2027_Invoice_Receipt_${registrationId}.pdf`, content: pdfBuffer });
          } catch (pdfErr) {
            console.error('[Verify Email Receipt PDF Error]:', pdfErr);
          }
          try {
            const passBuffer = await generatePassPdfBuffer(registrationId);
            attachments.push({ filename: `ETIMS2027_Participant_Pass_${registrationId}.pdf`, content: passBuffer });
          } catch (passErr) {
            console.error('[Verify Email Pass PDF Error]:', passErr);
          }

          return await sendMail('payment_approved', {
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
            dedupeKey: `payment_approved:${registrationId}`,
            attachments: attachments.length > 0 ? attachments : undefined,
          });
        } catch (err) {
          console.error('[Payment Email Background Error]:', err);
          return { success: false, error: String(err) };
        }
      })();

      res.json({
        success: true,
        message: 'Payment verified and confirmed successfully! Participant pass unlocked.',
        registration: updated,
        qrDataUrl,
        emailSent: false, // email is sent in background; check /admin/email logs for delivery status
        emailPending: true,
      });
    } catch (error: any) {
      console.error('[PaymentsController.verifyPayment Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to verify payment.' });
    }
  }

  /**
   * Admin Mark a registration as DUPLICATE (audit-logged, no hard delete)
   */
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

      res.json({ success: true, message: 'Payment marked as rejected. Participant can resubmit proof.' });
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
      const regRes = await db.query('SELECT * FROM registrations_visible WHERE delegate_id = $1', [delegateId]);
      const reg = regRes.rows[0];

      if (!reg) {
        return res.json({ success: true, registration: null });
      }

      let qrDataUrl = null;
      if (reg.qr_payload && req.query?.includeQr === '1') {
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
   * Get PDF Receipt for Registration (Delegate owner or staff admin)
   */
  static async getReceiptPdf(req: AuthRequest, res: Response) {
    try {
      const { registrationId } = req.params;
      if (!registrationId) {
        return res.status(400).json({ success: false, message: 'Registration ID is required.' });
      }

      const regRes = await db.query(
        `SELECT r.*, u.email as user_email, u.name as user_name,
                dp.full_name as profile_name, dp.email as profile_email,
                dp.mobile as profile_mobile, dp.institution as profile_institution
         FROM registrations_visible r
         LEFT JOIN users u ON r.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
         WHERE r.id = $1`,
        [registrationId]
      );
      const reg = regRes.rows[0];
      if (!reg) {
        return res.status(404).json({ success: false, message: 'Registration record not found.' });
      }

      const userRole = req.user?.role || '';
      const userId = req.user?.userId || '';
      const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF', 'FINANCE'].includes(userRole);
      const isOwner = reg.delegate_id === userId;

      if (!isStaff && !isOwner) {
        return res.status(403).json({ success: false, message: 'Forbidden: You do not have permission to view this receipt.' });
      }

      const status = String(reg.payment_status || '').toUpperCase();
      if (status !== 'VERIFIED' && status !== 'SUCCESS' && status !== 'PAID') {
        return res.status(409).json({ success: false, message: 'Payment not verified yet.' });
      }

      const pdfBuffer = await generateReceiptPdfBuffer(registrationId, reg);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="ETIMS2027_Receipt_${registrationId}.pdf"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error('[PaymentsController.getReceiptPdf Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to generate PDF receipt.' });
    }
  }

  /**
   * Admin Resend Receipt Email (explicit deliberate action)
   */
  static async resendReceiptEmail(req: AuthRequest, res: Response) {
    try {
      const { registrationId } = req.body;
      if (!registrationId) {
        return res.status(400).json({ success: false, message: 'Registration ID is required.' });
      }

      const regRes = await db.query(
        `SELECT r.*, u.email as user_email, u.name as user_name,
                dp.full_name as profile_name, dp.email as profile_email,
                dp.mobile as profile_mobile, dp.institution as profile_institution
         FROM registrations_visible r
         LEFT JOIN users u ON r.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
         WHERE r.id = $1`,
        [registrationId]
      );
      const reg = regRes.rows[0];
      if (!reg) {
        return res.status(404).json({ success: false, message: 'Registration record not found.' });
      }

      const status = String(reg.payment_status || '').toUpperCase();
      if (status !== 'VERIFIED' && status !== 'SUCCESS' && status !== 'PAID') {
        return res.status(409).json({ success: false, message: 'Payment not verified yet.' });
      }

      const userRes = await db.query(
        `SELECT u.email, u.name, dp.email as profile_email, dp.full_name as profile_name
         FROM users u
         LEFT JOIN delegate_profiles dp ON dp.delegate_id = u.id
         WHERE u.id = $1`,
        [reg.delegate_id]
      );
      const user = userRes.rows[0];
      const recipientEmail = user?.email || user?.profile_email;
      const recipientName = user?.name || user?.profile_name || 'Delegate';

      if (!recipientEmail) {
        return res.status(400).json({ success: false, message: 'Delegate email address not found.' });
      }

      let pdfBuffer: Buffer | undefined;
      try {
        pdfBuffer = await generateReceiptPdfBuffer(registrationId);
      } catch (pdfErr) {
        console.error('[Resend Receipt PDF Error]:', pdfErr);
      }

      const now = new Date().toISOString();
      const adminName = req.user?.name || 'Staff Admin';

      const mailResult = await sendMail('payment_approved', {
        to: recipientEmail,
        delegateId: reg.delegate_id,
        registrationId,
        receiptNumber: reg.receipt_number,
        name: recipientName,
        transactionId: reg.bank_ref_no || reg.phonepe_txn_id || 'Verified',
        amount: reg.amount_paid,
        paymentMethod: reg.payment_mode || 'UPI / Bank Transfer',
        paymentDate: new Date(reg.paid_at || now).toLocaleDateString('en-IN', { dateStyle: 'medium' }),
        dedupeKey: `resend_receipt:${registrationId}:${Date.now()}`,
        attachments: pdfBuffer ? [{ filename: `ETIMS2027_Receipt_${registrationId}.pdf`, content: pdfBuffer }] : undefined,
      });

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'RESEND_RECEIPT_EMAIL', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          adminName,
          req.user?.role || 'SUPER_ADMIN',
          `Resent receipt email for registration ${registrationId} to ${recipientEmail}`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({
        success: true,
        message: mailResult.success ? `Receipt email successfully resent to ${recipientEmail}.` : 'Receipt email queued/attempted with delivery issues (check /admin/email logs).',
      });
    } catch (error: any) {
      console.error('[PaymentsController.resendReceiptEmail Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to resend receipt email.' });
    }
  }
  static async listRegistrations(_req: AuthRequest, res: Response) {
    try {
      const registrationsRes = await db.query(`
        SELECT r.*, u.name as delegate_name, u.email as delegate_email, u.mobile as delegate_mobile,
               dp.institution as delegate_institution, dp.participant_code as participant_code, dp.delegate_type as delegate_type, dp.profile_json as delegate_profile_json
        FROM registrations_visible r
        LEFT JOIN users u ON r.delegate_id = u.id
        LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
        ORDER BY r.created_at DESC
      `);
      const registrations = registrationsRes.rows.map((row: any) => {
        let photoUrl = '';
        if (row.delegate_profile_json) {
          try { photoUrl = JSON.parse(row.delegate_profile_json)?.photoUrl || ''; } catch {}
        }
        const { delegate_profile_json: _ignored, ...rest } = row;
        return { ...rest, photo_url: photoUrl };
      });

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
