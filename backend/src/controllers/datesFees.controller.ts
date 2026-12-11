import { Request, Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { BROCHURE_DATA } from '../config/brochureData';

function mapMilestoneRow(r: any) {
  return {
    id: r.id,
    title: r.title,
    date: r.date,
    dateFormatted: r.date_formatted,
    isoDate: r.iso_date,
    type: r.type,
    description: r.description,
    isConference: Boolean(r.is_conference),
    sortOrder: Number(r.sort_order) || 1,
  };
}

function mapFeeRow(r: any) {
  return {
    id: r.id,
    category: r.category,
    code: r.code,
    earlyInr: Number(r.early_inr),
    regularInr: Number(r.regular_inr),
    description: r.description,
    sortOrder: Number(r.sort_order) || 1,
  };
}

export class DatesFeesController {
  // Milestones
  static async getMilestones(_req: Request, res: Response) {
    try {
      const result = await db.query('SELECT * FROM milestones WHERE is_hidden = false ORDER BY sort_order ASC');
      const milestones = result.rows.map(mapMilestoneRow);
      res.json({ success: true, milestones });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch milestones.' });
    }
  }

  static async addMilestone(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can add important dates.' });
      }

      const { id, title, date, dateFormatted, isoDate, type, description, isConference, sortOrder } = req.body;
      if (!title || !dateFormatted) {
        return res.status(400).json({ success: false, message: 'Milestone title and formatted date are required.' });
      }

      const milestoneId = id || `milestone_${Date.now()}`;
      
      const existing = await db.query('SELECT id FROM milestones WHERE id = $1', [milestoneId]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: `A milestone with key/id "${milestoneId}" already exists. Duplicate keys are not allowed.` });
      }

      const countRes = await db.query('SELECT COUNT(*) as count FROM milestones WHERE is_hidden = false');
      const order = sortOrder || parseInt(countRes.rows[0]?.count || '0', 10) + 1;

      await db.query(
        `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order, is_hidden)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false)`,
        [
          milestoneId,
          title,
          date || dateFormatted,
          dateFormatted,
          isoDate || new Date().toISOString(),
          type || 'PROVISIONAL',
          description || '',
          isConference ? 1 : 0,
          order,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'MILESTONE_ADDED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'SUPER_ADMIN',
          `Added important milestone: ${title}`,
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM milestones WHERE is_hidden = false ORDER BY sort_order ASC');
      res.status(201).json({
        success: true,
        message: 'Milestone added successfully.',
        milestones: listRes.rows.map(mapMilestoneRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to add milestone.' });
    }
  }

  static async bulkSaveMilestones(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update important dates.' });
      }

      const { milestones } = req.body;
      if (!Array.isArray(milestones)) {
        return res.status(400).json({ success: false, message: 'milestones array is required.' });
      }

      const idsSeen = new Set<string>();
      for (const m of milestones) {
        const key = m.id || m.title;
        if (idsSeen.has(key)) {
          return res.status(400).json({ success: false, message: `Duplicate milestone key/ID "${key}" detected in payload. Each milestone must have a unique key.` });
        }
        idsSeen.add(key);
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        for (let i = 0; i < milestones.length; i++) {
          const m = milestones[i];
          const milestoneId = m.id || `m-${Date.now()}-${i}`;
          await client.query(
            `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order, is_hidden)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false)
             ON CONFLICT (id) DO UPDATE SET
               title = EXCLUDED.title,
               date = EXCLUDED.date,
               date_formatted = EXCLUDED.date_formatted,
               iso_date = EXCLUDED.iso_date,
               type = EXCLUDED.type,
               description = EXCLUDED.description,
               is_conference = EXCLUDED.is_conference,
               sort_order = EXCLUDED.sort_order,
               is_hidden = false`,
            [
              milestoneId,
              m.title || 'Milestone',
              m.date || m.dateFormatted || '',
              m.dateFormatted || m.date || '',
              m.isoDate || new Date().toISOString(),
              m.type || 'PROVISIONAL',
              m.description || '',
              m.isConference ? 1 : 0,
              m.sortOrder ?? i + 1,
            ]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'UPDATE_MILESTONES_BULK', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Published ${milestones.length} conference milestones.`,
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM milestones ORDER BY sort_order ASC');
      res.json({
        success: true,
        message: 'Milestones saved and synchronized!',
        milestones: listRes.rows.map(mapMilestoneRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to save milestones.' });
    }
  }

  static async updateMilestone(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update important dates.' });
      }

      const { id } = req.params;
      const { title, date, dateFormatted, isoDate, type, description } = req.body;

      await db.query(
        `UPDATE milestones SET
           title = COALESCE($1, title),
           date = COALESCE($2, date),
           date_formatted = COALESCE($3, date_formatted),
           iso_date = COALESCE($4, iso_date),
           type = COALESCE($5, type),
           description = COALESCE($6, description)
         WHERE id = $7`,
        [title ?? null, date ?? null, dateFormatted ?? null, isoDate ?? null, type ?? null, description ?? null, id]
      );

      const updated = await db.query('SELECT * FROM milestones WHERE id = $1', [id]);
      res.json({ success: true, milestone: updated.rows[0] ? mapMilestoneRow(updated.rows[0]) : null });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update milestone.' });
    }
  }

  static async deleteMilestone(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can delete important dates.' });
      }

      const { id } = req.params;
      await db.query('DELETE FROM milestones WHERE id = $1', [id]);

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'MILESTONE_DELETED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'SUPER_ADMIN',
          `Deleted milestone ID: ${id}`,
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM milestones ORDER BY sort_order ASC');
      res.json({
        success: true,
        message: 'Milestone deleted successfully.',
        milestones: listRes.rows.map(mapMilestoneRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to delete milestone.' });
    }
  }

  static async resetMilestones(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can reset milestones.' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM milestones');
        for (const m of BROCHURE_DATA.milestones) {
          await client.query(
            `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              m.id,
              m.title,
              m.date,
              m.dateFormatted,
              m.isoDate,
              m.type,
              m.description,
              m.isConference ? 1 : 0,
              m.sortOrder,
            ]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'MILESTONES_RESET', 'Reset milestones to official brochure defaults.', $6)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'SUPER_ADMIN',
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM milestones ORDER BY sort_order ASC');
      res.json({
        success: true,
        message: 'Milestones reset to brochure defaults.',
        milestones: listRes.rows.map(mapMilestoneRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to reset milestones.' });
    }
  }

  // Fees
  static async getFees(_req: Request, res: Response) {
    try {
      const result = await db.query('SELECT * FROM fee_structures ORDER BY sort_order ASC');
      res.json({ success: true, feeStructure: result.rows.map(mapFeeRow) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch fees.' });
    }
  }

  static async bulkSaveFees(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update fee structures.' });
      }

      const { feeStructure } = req.body;
      if (!Array.isArray(feeStructure)) {
        return res.status(400).json({ success: false, message: 'feeStructure array is required.' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM fee_structures');
        for (let i = 0; i < feeStructure.length; i++) {
          const f = feeStructure[i];
          const code = String(f.code || `CAT_${i + 1}`).toUpperCase();
          await client.query(
            `INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              f.id || `fee-${i + 1}`,
              f.category || code,
              code,
              Number(f.earlyInr) || 0,
              Number(f.regularInr) || 0,
              f.description || '',
              f.sortOrder ?? i + 1,
            ]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'UPDATE_FEES_BULK', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Published ${feeStructure.length} fee tiers.`,
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM fee_structures ORDER BY sort_order ASC');
      res.json({
        success: true,
        message: 'Fee tiers saved and synchronized!',
        feeStructure: listRes.rows.map(mapFeeRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to save fee tiers.' });
    }
  }

  static async updateFee(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can update fee structures.' });
      }

      const { id } = req.params;
      const { category, earlyInr, regularInr, description } = req.body;

      await db.query(
        `UPDATE fee_structures SET
           category = COALESCE($1, category),
           early_inr = COALESCE($2, early_inr),
           regular_inr = COALESCE($3, regular_inr),
           description = COALESCE($4, description)
         WHERE id = $5`,
        [category ?? null, earlyInr ?? null, regularInr ?? null, description ?? null, id]
      );

      const updated = await db.query('SELECT * FROM fee_structures WHERE id = $1', [id]);
      res.json({ success: true, fee: updated.rows[0] ? mapFeeRow(updated.rows[0]) : null });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update fee.' });
    }
  }

  static async resetFees(req: AuthRequest, res: Response) {
    try {
      if (req.user?.role !== 'SUPER_ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Only Super Admin can reset fee structures.' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        await client.query('DELETE FROM fee_structures');
        for (const f of BROCHURE_DATA.feeStructure) {
          await client.query(
            `INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [`fee_${f.code.toLowerCase()}`, f.category, f.code, f.earlyInr, f.regularInr, f.description, f.sortOrder]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'FEES_RESET', 'Reset fee structures to official brochure defaults.', $6)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'staff',
          req.user?.name || 'Staff',
          req.user?.role || 'SUPER_ADMIN',
          req.ip || '127.0.0.1',
        ]
      );

      const listRes = await db.query('SELECT * FROM fee_structures ORDER BY sort_order ASC');
      res.json({
        success: true,
        message: 'Fee structures reset to brochure defaults.',
        feeStructure: listRes.rows.map(mapFeeRow),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to reset fees.' });
    }
  }
}
