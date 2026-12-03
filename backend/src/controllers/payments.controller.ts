import { Response } from 'express';
import QRCode from 'qrcode';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { createQrPassPayload } from '../utils/qrChecksum';
import { MailService } from '../services/mail.service';

export class PaymentsController {
  /**
   * Calculate Fee
   */
  static calculateFee(req: AuthRequest, res: Response) {
    const { categoryCode } = req.body;

    const fee = db.prepare('SELECT * FROM fee_structures WHERE code = ?').get(categoryCode?.toUpperCase()) as any;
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
      finalAmount: amount
    });
  }

  /**
   * Initiate Payment Proof Submission (Supports optional screenshot file upload)
   */
  static initiatePayment(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    if (!delegateId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { categoryCode, paymentMode, transactionId } = req.body;
    const uploadedFile = req.file;

    const fee = db.prepare('SELECT * FROM fee_structures WHERE code = ?').get(categoryCode?.toUpperCase()) as any;
    if (!fee) {
      return res.status(400).json({ success: false, message: 'Invalid fee category.' });
    }

    const isEarlyBird = Date.now() <= new Date('2027-06-20T23:59:59+05:30').getTime();
    const amount = isEarlyBird ? fee.early_inr : fee.regular_inr;

    // Check if registration already exists
    const existing = db.prepare('SELECT * FROM registrations WHERE delegate_id = ?').get(delegateId) as any;
    if (existing && existing.payment_status === 'VERIFIED') {
      return res.status(400).json({ success: false, message: 'Payment already verified and confirmed for this delegate.' });
    }

    const regId = existing ? existing.id : `REG-2027-${String(Math.floor(100 + Math.random() * 900))}`;
    const now = new Date().toISOString();
    const txnRef = transactionId || `TXN_${Date.now()}`;
    const screenshotPath = uploadedFile ? `/uploads/payments/${uploadedFile.filename}` : (existing?.payment_screenshot || null);

    if (existing) {
      db.prepare(`
        UPDATE registrations SET
          category_code = ?, category_name = ?, is_early_bird = ?,
          base_fee = ?, amount_paid = ?, payment_mode = ?, phonepe_txn_id = ?,
          payment_screenshot = ?, payment_status = 'PENDING_VERIFICATION', updated_at = ?
        WHERE id = ?
      `).run(
        fee.code, fee.category, isEarlyBird ? 1 : 0,
        amount, amount, paymentMode || 'UPI_QR', txnRef,
        screenshotPath, now, regId
      );
    } else {
      db.prepare(`
        INSERT INTO registrations (
          id, delegate_id, category_code, category_name, is_early_bird,
          base_fee, amount_paid, payment_status, payment_mode, phonepe_txn_id,
          payment_screenshot, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING_VERIFICATION', ?, ?, ?, ?, ?)
      `).run(
        regId, delegateId, fee.code, fee.category, isEarlyBird ? 1 : 0,
        amount, amount, paymentMode || 'UPI_QR', txnRef,
        screenshotPath, now, now
      );
    }

    res.json({
      success: true,
      message: 'Payment proof submitted successfully. Status is Pending Verification. Delegate pass will be unlocked upon admin approval.',
      registrationId: regId,
      amount,
      paymentStatus: 'PENDING_VERIFICATION'
    });
  }

  /**
   * Admin Approve/Verify Payment (Explicit Admin Action)
   */
  static async verifyPayment(req: AuthRequest, res: Response) {
    const { registrationId, paymentMode } = req.body;

    const reg = db.prepare('SELECT * FROM registrations WHERE id = ?').get(registrationId) as any;
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }

    const now = new Date().toISOString();
    const receiptNumber = reg.receipt_number || `INV-ETIMS-2027-${registrationId.replace(/[^0-9]/g, '') || String(Math.floor(1000 + Math.random() * 9000))}`;
    const bankRefNo = reg.bank_ref_no || `HDFC${Math.floor(10000000 + Math.random() * 90000000)}`;

    // Generate secure QR payload with checksum
    const qrPayload = createQrPassPayload(registrationId);

    // Generate base64 QR Image
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 256,
      color: {
        dark: '#0B1F3A',
        light: '#FFFFFF'
      }
    });

    db.prepare(`
      UPDATE registrations SET
        payment_status = 'VERIFIED',
        payment_mode = COALESCE(?, payment_mode),
        bank_ref_no = ?,
        paid_at = COALESCE(paid_at, ?),
        receipt_number = ?,
        qr_payload = ?,
        updated_at = ?
      WHERE id = ?
    `).run(
      paymentMode || reg.payment_mode || 'UPI_QR',
      bankRefNo,
      now,
      receiptNumber,
      qrPayload,
      now,
      registrationId
    );

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'PAYMENT_VERIFIED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      req.user?.userId || 'admin',
      req.user?.name || 'Staff Admin',
      req.user?.role || 'SUPER_ADMIN',
      `Payment verified for registration ${registrationId}. Receipt: ${receiptNumber}`,
      req.ip || '127.0.0.1'
    );

    const updated = db.prepare('SELECT * FROM registrations WHERE id = ?').get(registrationId) as any;
    const user = db.prepare('SELECT email, name FROM users WHERE id = ?').get(updated.delegate_id) as any;

    if (user && user.email) {
      MailService.sendPaymentConfirmation(user.email, {
        delegateId: registrationId,
        name: user.name || 'Delegate',
        transactionId: bankRefNo,
        amount: updated.amount_paid,
        paymentMethod: updated.payment_mode || 'UPI / PhonePe',
        paymentDate: new Date(now).toLocaleDateString('en-IN', { dateStyle: 'medium' })
      }).catch(err => console.error('[Payment Email Error]', err));
    }

    res.json({
      success: true,
      message: 'Payment verified and confirmed successfully! Delegate pass unlocked.',
      registration: updated,
      qrDataUrl
    });
  }

  /**
   * Admin Reject Payment
   */
  static rejectPayment(req: AuthRequest, res: Response) {
    const { registrationId, reason } = req.body;
    const reg = db.prepare('SELECT * FROM registrations WHERE id = ?').get(registrationId) as any;
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration record not found.' });
    }

    const now = new Date().toISOString();
    db.prepare(`
      UPDATE registrations SET payment_status = 'REJECTED', updated_at = ? WHERE id = ?
    `).run(now, registrationId);

    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'PAYMENT_REJECTED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      req.user?.userId || 'admin',
      req.user?.name || 'Staff Admin',
      req.user?.role || 'SUPER_ADMIN',
      `Payment rejected for registration ${registrationId}. Reason: ${reason || 'Incorrect proof'}`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, message: 'Payment marked as rejected. Delegate can resubmit proof.' });
  }

  /**
   * Get current delegate's registration and QR pass
   */
  static async getMyRegistration(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    const reg = db.prepare('SELECT * FROM registrations WHERE delegate_id = ?').get(delegateId) as any;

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
          light: '#FFFFFF'
        }
      });
    }

    res.json({
      success: true,
      registration: reg,
      qrDataUrl
    });
  }

  /**
   * List all registrations (Staff Admin only)
   */
  static listRegistrations(_req: AuthRequest, res: Response) {
    const registrations = db.prepare(`
      SELECT r.*, u.name as delegate_name, u.email as delegate_email, u.mobile as delegate_mobile,
             dp.institution as delegate_institution
      FROM registrations r
      LEFT JOIN users u ON r.delegate_id = u.id
      LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
      ORDER BY r.created_at DESC
    `).all() as any[];

    const totalCollected = registrations
      .filter(r => r.payment_status === 'SUCCESS')
      .reduce((sum, r) => sum + (r.amount_paid || 0), 0);

    const paidCount = registrations.filter(r => r.payment_status === 'SUCCESS').length;

    res.json({
      success: true,
      count: registrations.length,
      metrics: {
        totalCollected,
        paidCount,
        pendingCount: registrations.length - paidCount
      },
      registrations
    });
  }
}
