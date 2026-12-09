import { Request, Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

export class SettingsController {
  /**
   * Public settings endpoint: returns registration controls, bank/UPI settings,
   * volunteer controls, landing notice, certificate categories, award assignments,
   * AI review setting, and live registration/volunteer counts.
   */
  static async getPublicSettings(_req: Request, res: Response) {
    try {
      const [settingsRes, delegateCountRes, volCountRes] = await Promise.all([
        db.query('SELECT key, value_json, updated_at FROM site_settings'),
        db.query("SELECT COUNT(*)::int as count FROM users WHERE UPPER(role) = 'DELEGATE'"),
        db.query('SELECT COUNT(*)::int as count FROM volunteers'),
      ]);

      const settings: Record<string, any> = {};
      for (const row of settingsRes.rows) {
        try {
          settings[row.key] = JSON.parse(row.value_json);
        } catch {
          settings[row.key] = row.value_json;
        }
      }

      res.json({
        success: true,
        settings,
        counts: {
          delegates: delegateCountRes.rows[0]?.count || 0,
          volunteers: volCountRes.rows[0]?.count || 0,
        },
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch settings.' });
    }
  }

  /**
   * Get single setting by key
   */
  static async getSetting(req: Request, res: Response) {
    try {
      const { key } = req.params;
      const result = await db.query('SELECT key, value_json, updated_at FROM site_settings WHERE key = $1', [key]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Setting key not found.' });
      }
      let value: any = result.rows[0].value_json;
      try {
        value = JSON.parse(value);
      } catch {
        // leave raw
      }
      res.json({ success: true, key, value, updatedAt: result.rows[0].updated_at });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch setting.' });
    }
  }

  /**
   * Update/Upsert setting by key (Staff Admin)
   */
  static async upsertSetting(req: AuthRequest, res: Response) {
    try {
      const { key } = req.params;
      const value = req.body?.value !== undefined ? req.body.value : req.body;
      if (!key || value === undefined) {
        return res.status(400).json({ success: false, message: 'Setting key and value are required.' });
      }

      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO site_settings (key, value_json, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET
           value_json = EXCLUDED.value_json,
           updated_at = EXCLUDED.updated_at`,
        [key, JSON.stringify(value), now]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `UPDATE_SETTING_${key.toUpperCase()}`,
          `Updated configuration for "${key}".`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, key, value, updatedAt: now });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update setting.' });
    }
  }
}
