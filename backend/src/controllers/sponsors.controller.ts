import { Request, Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

function mapSponsorRow(r: any) {
  return {
    id: r.id,
    name: r.name,
    tier: r.tier || '',
    logoUrl: r.logo_url || '',
    websiteUrl: r.website_url || '',
    displayOrder: Number(r.display_order) || 1,
    isActive: Number(r.is_active) !== 0,
  };
}

export class SponsorsController {
  static async list(req: Request, res: Response) {
    try {
      const activeOnly = req.query.activeOnly === 'true';
      const query = activeOnly
        ? 'SELECT * FROM sponsors WHERE is_active = 1 ORDER BY display_order ASC, created_at ASC'
        : 'SELECT * FROM sponsors ORDER BY display_order ASC, created_at ASC';
      const result = await db.query(query);
      res.json({ success: true, sponsors: result.rows.map(mapSponsorRow) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch sponsors.' });
    }
  }

  static async create(req: AuthRequest, res: Response) {
    try {
      const { name, tier, logoUrl, websiteUrl, displayOrder, isActive } = req.body;
      if (!name || !String(name).trim()) {
        return res.status(400).json({ success: false, message: 'Sponsor name is required.' });
      }

      const id = `SP-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();

      await db.query(
        `INSERT INTO sponsors (id, name, tier, logo_url, website_url, display_order, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          id,
          String(name).trim(),
          tier || '',
          logoUrl || '',
          websiteUrl || '',
          Number(displayOrder) || 1,
          isActive === false ? 0 : 1,
          now,
          now,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'ADD_SPONSOR', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Added sponsor: ${String(name).trim()}`,
          req.ip || '127.0.0.1',
        ]
      );

      const created = await db.query('SELECT * FROM sponsors WHERE id = $1', [id]);
      res.status(201).json({ success: true, sponsor: mapSponsorRow(created.rows[0]) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to add sponsor.' });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, tier, logoUrl, websiteUrl, displayOrder, isActive } = req.body;

      const existing = await db.query('SELECT * FROM sponsors WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Sponsor not found.' });
      }

      const now = new Date().toISOString();
      await db.query(
        `UPDATE sponsors SET
           name = COALESCE($1, name),
           tier = COALESCE($2, tier),
           logo_url = COALESCE($3, logo_url),
           website_url = COALESCE($4, website_url),
           display_order = COALESCE($5, display_order),
           is_active = COALESCE($6, is_active),
           updated_at = $7
         WHERE id = $8`,
        [
          name !== undefined ? String(name).trim() : null,
          tier ?? null,
          logoUrl ?? null,
          websiteUrl ?? null,
          displayOrder !== undefined ? Number(displayOrder) : null,
          isActive !== undefined ? (isActive ? 1 : 0) : null,
          now,
          id,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'UPDATE_SPONSOR', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Updated sponsor ID: ${id}`,
          req.ip || '127.0.0.1',
        ]
      );

      const updated = await db.query('SELECT * FROM sponsors WHERE id = $1', [id]);
      res.json({ success: true, sponsor: mapSponsorRow(updated.rows[0]) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update sponsor.' });
    }
  }

  static async remove(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const existing = await db.query('SELECT * FROM sponsors WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Sponsor not found.' });
      }

      await db.query('DELETE FROM sponsors WHERE id = $1', [id]);

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'REMOVE_SPONSOR', $6, $7)`,
        [
          `audit_${Date.now()}`,
          new Date().toISOString(),
          req.user?.userId || 'admin',
          req.user?.name || 'Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Removed sponsor ID: ${id} (${existing.rows[0].name})`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: 'Sponsor deleted successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to remove sponsor.' });
    }
  }
}
