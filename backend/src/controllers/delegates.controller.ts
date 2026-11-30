import { Response } from 'express';
import { getDb } from '../db/databaseMongo';
import { AuthRequest } from '../middleware/auth.middleware';

export class DelegatesController {
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const db = getDb();
      const profile = await db.collection('delegate_profiles').findOne({ delegate_id: req.user.userId });
      res.json({ success: true, profile: profile || {} });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMyProfile(req: AuthRequest, res: Response) {
    return DelegatesController.getProfile(req, res);
  }

  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const db = getDb();
      const updates = { ...req.body, updated_at: new Date().toISOString(), is_complete: 1 };
      delete updates.delegate_id;

      await db.collection('delegate_profiles').updateOne(
        { delegate_id: req.user.userId },
        { $set: updates },
        { upsert: true }
      );

      const updated = await db.collection('delegate_profiles').findOne({ delegate_id: req.user.userId });
      res.json({ success: true, message: 'Profile updated successfully', profile: updated });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async saveProfile(req: AuthRequest, res: Response) {
    return DelegatesController.updateProfile(req, res);
  }

  static async getAllDelegates(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const delegates = await db.collection('delegate_profiles').find({}).toArray();
      res.json({ success: true, delegates });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async listDelegates(req: AuthRequest, res: Response) {
    return DelegatesController.getAllDelegates(req, res);
  }

  static async exportCsv(req: AuthRequest, res: Response) {
    res.setHeader('Content-Type', 'text/csv');
    res.send('delegate_id,full_name,email,mobile,institution\n');
  }

  static async getDelegateDetails(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const db = getDb();
      const profile = await db.collection('delegate_profiles').findOne({ delegate_id: id });
      res.json({ success: true, profile });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}
