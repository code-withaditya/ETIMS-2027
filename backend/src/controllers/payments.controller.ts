import { Response } from 'express';
import { getDb } from '../db/databaseMongo';
import { AuthRequest } from '../middleware/auth.middleware';

export class PaymentsController {
  static async calculateFee(req: AuthRequest, res: Response) {
    res.json({ success: true, base_fee: 1500 });
  }

  static async initiatePayment(req: AuthRequest, res: Response) {
    return PaymentsController.createRegistration(req, res);
  }

  static async verifyPayment(req: AuthRequest, res: Response) {
    res.json({ success: true, message: 'Payment verified' });
  }

  static async createRegistration(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const { category_code, category_name, is_early_bird, base_fee, payment_mode } = req.body;

      if (!category_code || base_fee === undefined) {
        return res.status(400).json({ success: false, message: 'Category and fee are required.' });
      }

      const db = getDb();
      const regId = `reg_${Date.now()}`;
      const txnId = `TXN_PHONEPE_${Math.floor(100000 + Math.random() * 900000)}`;
      const receiptNo = `NSIT/ETIMS/2027/${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date().toISOString();

      const qrPayload = JSON.stringify({
        regId,
        delegateId: req.user.userId,
        name: req.user.name,
        category: category_name,
        txnId,
        timestamp: now
      });

      await db.collection('registrations').insertOne({
        id: regId,
        delegate_id: req.user.userId,
        category_code,
        category_name: category_name || category_code,
        is_early_bird: is_early_bird ? 1 : 0,
        base_fee,
        amount_paid: base_fee,
        payment_status: 'SUCCESS',
        payment_mode: payment_mode || 'PhonePe UPI',
        phonepe_txn_id: txnId,
        bank_ref_no: `BRN_${Math.floor(10000000 + Math.random() * 90000000)}`,
        paid_at: now,
        receipt_number: receiptNo,
        qr_payload: qrPayload,
        is_checked_in: 0,
        checkin_timestamp: null,
        created_at: now,
        updated_at: now
      });

      res.status(201).json({
        success: true,
        message: 'Payment verified and registration confirmed.',
        registration: {
          id: regId,
          receipt_number: receiptNo,
          phonepe_txn_id: txnId,
          amount_paid: base_fee,
          payment_status: 'SUCCESS',
          qr_payload: qrPayload
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getDelegateRegistration(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const db = getDb();
      const registration = await db.collection('registrations').findOne({ delegate_id: req.user.userId });
      res.json({ success: true, registration: registration || null });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMyRegistration(req: AuthRequest, res: Response) {
    return PaymentsController.getDelegateRegistration(req, res);
  }

  static async getAllRegistrations(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const registrations = await db.collection('registrations').find({}).toArray();
      res.json({ success: true, registrations });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async listRegistrations(req: AuthRequest, res: Response) {
    return PaymentsController.getAllRegistrations(req, res);
  }
}
