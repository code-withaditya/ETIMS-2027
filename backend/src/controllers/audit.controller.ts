import { Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

export class AuditController {
  static async getLogs(req: AuthRequest, res: Response) {
    try {
      const { search, role, limit = '100', offset = '0' } = req.query;

      let query = 'SELECT * FROM audit_logs WHERE 1=1';
      const params: any[] = [];

      if (role) {
        params.push(role);
        query += ` AND role = $${params.length}`;
      }

      if (search) {
        const term = `%${String(search)}%`;
        params.push(term, term, term);
        const idx = params.length;
        query += ` AND (action ILIKE $${idx - 2} OR details ILIKE $${idx - 1} OR user_name ILIKE $${idx})`;
      }

      params.push(parseInt(String(limit), 10) || 100, parseInt(String(offset), 10) || 0);
      query += ` ORDER BY timestamp DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

      const [logsRes, countRes] = await Promise.all([
        db.query(query, params),
        db.query('SELECT COUNT(*)::int as total FROM audit_logs'),
      ]);

      res.json({
        success: true,
        total: countRes.rows[0]?.total || 0,
        count: logsRes.rows.length,
        logs: logsRes.rows,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load audit logs.' });
    }
  }

  static async exportCsv(_req: AuthRequest, res: Response) {
    try {
      const logsRes = await db.query('SELECT * FROM audit_logs ORDER BY timestamp DESC');
      const logs = logsRes.rows;

      const headers = ['Timestamp', 'User ID', 'User Name', 'Role', 'Action', 'Details', 'IP Address'];
      const rows = logs.map((l) => [
        l.timestamp,
        l.user_id,
        `"${(l.user_name || '').replace(/"/g, '""')}"`,
        l.role,
        l.action,
        `"${(l.details || '').replace(/"/g, '""')}"`,
        l.ip_address || '',
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="etims-2027-audit-logs.csv"');
      res.send(csvContent);
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to export audit logs.' });
    }
  }
}
