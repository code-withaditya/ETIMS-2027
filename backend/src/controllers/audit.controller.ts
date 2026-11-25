import { Response } from 'express';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';

export class AuditController {
  static getLogs(req: AuthRequest, res: Response) {
    const { search, role, limit = '50', offset = '0' } = req.query;

    let query = 'SELECT * FROM audit_logs WHERE 1=1';
    const params: any[] = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (action LIKE ? OR details LIKE ? OR user_name LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit as string, 10), parseInt(offset as string, 10));

    const logs = db.prepare(query).all(...params);
    const countRow = db.prepare('SELECT COUNT(*) as total FROM audit_logs').get() as { total: number };

    res.json({
      success: true,
      total: countRow.total,
      count: logs.length,
      logs
    });
  }

  static exportCsv(_req: AuthRequest, res: Response) {
    const logs = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC').all() as any[];

    const headers = ['Timestamp', 'User ID', 'User Name', 'Role', 'Action', 'Details', 'IP Address'];
    const rows = logs.map(l => [
      l.timestamp,
      l.user_id,
      `"${(l.user_name || '').replace(/"/g, '""')}"`,
      l.role,
      l.action,
      `"${(l.details || '').replace(/"/g, '""')}"`,
      l.ip_address || ''
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="etims-2027-audit-logs.csv"');
    res.send(csvContent);
  }
}
