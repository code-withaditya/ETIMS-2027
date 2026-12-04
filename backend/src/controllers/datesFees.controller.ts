import { Request, Response } from 'express';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { BROCHURE_DATA } from '../config/brochureData';

export class DatesFeesController {
  // Milestones
  static getMilestones(_req: Request, res: Response) {
    const list = db.prepare('SELECT * FROM milestones ORDER BY sort_order ASC').all();
    res.json({ success: true, milestones: list });
  }

  static addMilestone(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can add important dates.' });
    }

    const { title, date, dateFormatted, isoDate, type, description, isConference, sortOrder } = req.body;
    if (!title || !dateFormatted) {
      return res.status(400).json({ success: false, message: 'Milestone title and formatted date are required.' });
    }

    const id = `milestone_${Date.now()}`;
    const countRes = db.prepare('SELECT COUNT(*) as count FROM milestones').get() as { count: number };
    const order = sortOrder || countRes.count + 1;

    db.prepare(`
      INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title,
      date || dateFormatted,
      dateFormatted,
      isoDate || new Date().toISOString().split('T')[0],
      type || 'PROVISIONAL',
      description || '',
      isConference ? 1 : 0,
      order
    );

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'MILESTONE_ADDED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      new Date().toISOString(),
      req.user?.userId || 'staff',
      req.user?.name || 'Staff',
      req.user?.role || 'SUPER_ADMIN',
      `Added important milestone: ${title}`,
      req.ip || '127.0.0.1'
    );

    const list = db.prepare('SELECT * FROM milestones ORDER BY sort_order ASC').all();
    res.status(201).json({ success: true, message: 'Milestone added successfully.', milestones: list });
  }

  static updateMilestone(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update important dates.' });
    }

    const { id } = req.params;
    const { title, date, dateFormatted, isoDate, type, description } = req.body;

    db.prepare(`
      UPDATE milestones SET
        title = COALESCE(?, title),
        date = COALESCE(?, date),
        date_formatted = COALESCE(?, date_formatted),
        iso_date = COALESCE(?, iso_date),
        type = COALESCE(?, type),
        description = COALESCE(?, description)
      WHERE id = ?
    `).run(title, date, dateFormatted, isoDate, type, description, id);

    const updated = db.prepare('SELECT * FROM milestones WHERE id = ?').get(id);
    res.json({ success: true, milestone: updated });
  }

  static deleteMilestone(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can delete important dates.' });
    }

    const { id } = req.params;
    db.prepare('DELETE FROM milestones WHERE id = ?').run(id);

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'MILESTONE_DELETED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      new Date().toISOString(),
      req.user?.userId || 'staff',
      req.user?.name || 'Staff',
      req.user?.role || 'SUPER_ADMIN',
      `Deleted milestone ID: ${id}`,
      req.ip || '127.0.0.1'
    );

    const list = db.prepare('SELECT * FROM milestones ORDER BY sort_order ASC').all();
    res.json({ success: true, message: 'Milestone deleted successfully.', milestones: list });
  }

  static resetMilestones(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can reset milestones.' });
    }

    db.prepare('DELETE FROM milestones').run();
    const insert = db.prepare(`
      INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    BROCHURE_DATA.milestones.forEach((m) => {
      insert.run(m.id, m.title, m.date, m.dateFormatted, m.isoDate, m.type, m.description, m.isConference ? 1 : 0, m.sortOrder);
    });

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'MILESTONES_RESET', 'Reset milestones to official brochure defaults.', ?)
    `).run(`audit_${Date.now()}`, new Date().toISOString(), req.user?.userId || 'staff', req.user?.name || 'Staff', req.user?.role || 'SUPER_ADMIN', req.ip || '127.0.0.1');

    const list = db.prepare('SELECT * FROM milestones ORDER BY sort_order ASC').all();
    res.json({ success: true, message: 'Milestones reset to brochure defaults.', milestones: list });
  }

  // Fees
  static getFees(_req: Request, res: Response) {
    const list = db.prepare('SELECT * FROM fee_structures ORDER BY sort_order ASC').all();
    res.json({ success: true, feeStructure: list });
  }

  static updateFee(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update fee structures.' });
    }

    const { id } = req.params;
    const { category, earlyInr, regularInr, description } = req.body;

    db.prepare(`
      UPDATE fee_structures SET
        category = COALESCE(?, category),
        early_inr = COALESCE(?, early_inr),
        regular_inr = COALESCE(?, regular_inr),
        description = COALESCE(?, description)
      WHERE id = ?
    `).run(category, earlyInr, regularInr, description, id);

    const updated = db.prepare('SELECT * FROM fee_structures WHERE id = ?').get(id);
    res.json({ success: true, fee: updated });
  }

  static resetFees(req: AuthRequest, res: Response) {
    if (req.user?.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can reset fee structures.' });
    }

    db.prepare('DELETE FROM fee_structures').run();
    const insert = db.prepare(`
      INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    BROCHURE_DATA.feeStructure.forEach((f) => {
      insert.run(`fee_${f.code.toLowerCase()}`, f.category, f.code, f.earlyInr, f.regularInr, f.description, f.sortOrder);
    });

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'FEES_RESET', 'Reset fee structures to official brochure defaults.', ?)
    `).run(`audit_${Date.now()}`, new Date().toISOString(), req.user?.userId || 'staff', req.user?.name || 'Staff', req.user?.role || 'SUPER_ADMIN', req.ip || '127.0.0.1');

    const list = db.prepare('SELECT * FROM fee_structures ORDER BY sort_order ASC').all();
    res.json({ success: true, message: 'Fee structures reset to brochure defaults.', feeStructure: list });
  }
}
