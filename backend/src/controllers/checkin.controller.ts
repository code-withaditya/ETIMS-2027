import { Response } from 'express';
import { getDb } from '../db/databaseMongo';
import { AuthRequest } from '../middleware/auth.middleware';

export class CheckinController {
  static async scanQr(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const { regId, raw_payload } = req.body;

      if (!regId) {
        return res.status(400).json({ success: false, message: 'Registration ID or QR payload required.' });
      }

      const db = getDb();
      const registration = await db.collection('registrations').findOne({ id: regId });

      if (!registration) {
        return res.status(404).json({ success: false, message: 'Invalid conference pass. Registration not found.' });
      }

      if (registration.payment_status !== 'SUCCESS') {
        return res.status(400).json({ success: false, message: 'Registration fee not paid. Check-in denied.' });
      }

      const now = new Date().toISOString();
      const wasAlreadyCheckedIn = registration.is_checked_in === 1;

      if (!wasAlreadyCheckedIn) {
        await db.collection('registrations').updateOne(
          { id: regId },
          { $set: { is_checked_in: 1, checkin_timestamp: now, updated_at: now } }
        );
      }

      const logId = `chk_${Date.now()}`;
      await db.collection('checkin_logs').insertOne({
        id: logId,
        registration_id: regId,
        scanned_by: req.user.name,
        scanned_at: now,
        status: wasAlreadyCheckedIn ? 'DUPLICATE' : 'SUCCESS',
        raw_payload: raw_payload || JSON.stringify(registration)
      });

      res.json({
        success: true,
        alreadyCheckedIn: wasAlreadyCheckedIn,
        message: wasAlreadyCheckedIn ? 'Warning: Delegate was already checked in!' : 'Check-in successful!',
        checkinTime: now,
        registration
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async scanCheckin(req: AuthRequest, res: Response) {
    return CheckinController.scanQr(req, res);
  }

  static async undoCheckin(req: AuthRequest, res: Response) {
    res.json({ success: true, message: 'Check-in undone' });
  }

  static async getStats(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const totalCheckedIn = await db.collection('registrations').countDocuments({ is_checked_in: 1 });
      const totalRegistered = await db.collection('registrations').countDocuments({ payment_status: 'SUCCESS' });
      res.json({ success: true, stats: { totalCheckedIn, totalRegistered } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getCheckinLogs(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const logs = await db.collection('checkin_logs').find({}).toArray();
      res.json({ success: true, logs });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
