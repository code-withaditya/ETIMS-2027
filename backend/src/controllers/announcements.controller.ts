import { Request, Response } from 'express';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';

export class AnnouncementsController {
  static getAll(_req: Request, res: Response) {
    const list = db.prepare('SELECT * FROM announcements ORDER BY date DESC, created_at DESC').all();
    res.json({ success: true, announcements: list });
  }

  static getTicker(_req: Request, res: Response) {
    const list = db.prepare('SELECT * FROM announcements WHERE is_ticker = 1 ORDER BY date DESC, created_at DESC').all();
    res.json({ success: true, announcements: list });
  }

  static create(req: AuthRequest, res: Response) {
    const { title, content, category, isTicker, isEmergency } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const id = `ann-${Date.now()}`;
    const date = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO announcements (id, title, content, category, date, is_ticker, is_emergency, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title.trim(),
      content.trim(),
      category || 'General',
      date,
      isTicker ? 1 : 0,
      isEmergency ? 1 : 0,
      now
    );

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'ANNOUNCEMENT_CREATED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      req.user?.userId || 'staff',
      req.user?.name || 'Staff',
      req.user?.role || 'CONTENT_EDITOR',
      `Created announcement: "${title}"`,
      req.ip || '127.0.0.1'
    );

    const created = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
    res.status(201).json({ success: true, announcement: created });
  }

  static update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { title, content, category, isTicker, isEmergency } = req.body;

    const ann = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
    if (!ann) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    db.prepare(`
      UPDATE announcements SET
        title = COALESCE(?, title),
        content = COALESCE(?, content),
        category = COALESCE(?, category),
        is_ticker = COALESCE(?, is_ticker),
        is_emergency = COALESCE(?, is_emergency)
      WHERE id = ?
    `).run(
      title, content, category,
      isTicker !== undefined ? (isTicker ? 1 : 0) : null,
      isEmergency !== undefined ? (isEmergency ? 1 : 0) : null,
      id
    );

    const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
    res.json({ success: true, announcement: updated });
  }

  static delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const ann = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
    if (!ann) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    db.prepare('DELETE FROM announcements WHERE id = ?').run(id);

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'ANNOUNCEMENT_DELETED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      new Date().toISOString(),
      req.user?.userId || 'staff',
      req.user?.name || 'Staff',
      req.user?.role || 'CONTENT_EDITOR',
      `Deleted announcement ID: ${id}`,
      req.ip || '127.0.0.1'
    );

    res.json({ success: true, message: 'Announcement deleted successfully.' });
  }
}
