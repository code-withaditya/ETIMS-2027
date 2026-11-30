import { Response } from 'express';
import { getDb } from '../db/databaseMongo';
import { AuthRequest } from '../middleware/auth.middleware';

export class AuditController {
  static async getLogs(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const logs = await db.collection('audit_logs').find({}).sort({ timestamp: -1 }).limit(100).toArray();
      res.json({ success: true, logs });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getAuditLogs(req: AuthRequest, res: Response) {
    return AuditController.getLogs(req, res);
  }

  static async exportCsv(req: AuthRequest, res: Response) {
    res.setHeader('Content-Type', 'text/csv');
    res.send('id,timestamp,user_name,role,action\n');
  }
}
