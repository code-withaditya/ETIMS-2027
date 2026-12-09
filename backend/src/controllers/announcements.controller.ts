import { Request, Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

export class AnnouncementsController {
  static async getAll(_req: Request, res: Response) {
    try {
      const result = await db.query('SELECT * FROM announcements ORDER BY date DESC, created_at DESC');
      res.json({ success: true, announcements: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load announcements.' });
    }
  }

  static async getTicker(_req: Request, res: Response) {
    try {
      const result = await db.query(
        'SELECT * FROM announcements WHERE is_ticker = 1 ORDER BY date DESC, created_at DESC'
      );
      res.json({ success: true, announcements: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load ticker announcements.' });
    }
  }

  static async create(req: AuthRequest, res: Response) {
    try {
      const { title, content, category, isTicker, isEmergency } = req.body;
      if (!title || !content) {
        return res.status(400).json({ success: false, message: 'Title and content are required.' });
      }

      const id = `ann-${Date.now()}`;
      const date = new Date().toISOString().split('T')[0];
      const now = new Date().toISOString();

      await db.query(
        `INSERT INTO announcements (id, title, content, category, date, is_ticker, is_emergency, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          id,
          title.trim(),
          content.trim(),
          category || 'General',
          date,
          isTicker ? 1 : 0,
          isEmergency ? 1 : 0,
          now,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'ANNOUNCEMENT_CREATED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'CONTENT_EDITOR',
          `Created announcement: "${title}"`,
          req.ip || '127.0.0.1',
        ]
      );

      const createdRes = await db.query('SELECT * FROM announcements WHERE id = $1', [id]);
      res.status(201).json({ success: true, announcement: createdRes.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create announcement.' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { title, content, category, isTicker, isEmergency } = req.body;

      const existing = await db.query('SELECT * FROM announcements WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Announcement not found.' });
      }

      await db.query(
        `UPDATE announcements SET
           title = COALESCE($1, title),
           content = COALESCE($2, content),
           category = COALESCE($3, category),
           is_ticker = COALESCE($4, is_ticker),
           is_emergency = COALESCE($5, is_emergency)
         WHERE id = $6`,
        [
          title ?? null,
          content ?? null,
          category ?? null,
          isTicker !== undefined ? (isTicker ? 1 : 0) : null,
          isEmergency !== undefined ? (isEmergency ? 1 : 0) : null,
          id,
        ]
      );

      const updated = await db.query('SELECT * FROM announcements WHERE id = $1', [id]);
      res.json({ success: true, announcement: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update announcement.' });
    }
  }

  static async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const existing = await db.query('SELECT * FROM announcements WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Announcement not found.' });
      }

      await db.query('DELETE FROM announcements WHERE id = $1', [id]);

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'ANNOUNCEMENT_DELETED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'CONTENT_EDITOR',
          `Deleted announcement ID: ${id}`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: 'Announcement deleted successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to delete announcement.' });
    }
  }
}
