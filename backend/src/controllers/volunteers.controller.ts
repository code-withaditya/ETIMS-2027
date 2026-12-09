import { Request, Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

function mapVolunteerRow(r: any, includePassword = false) {
  let perms: string[] = ['Registration & Helpdesk', 'Check-In & Badge Desk'];
  if (r.assigned_permissions_json) {
    try {
      perms = JSON.parse(r.assigned_permissions_json);
    } catch {
      // keep default
    }
  }
  const base: any = {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    mobile: r.mobile,
    rollNumber: r.roll_number,
    photoUrl: r.photo_url || '',
    course: r.course,
    branch: r.branch,
    session: r.session || '',
    section: r.section || '',
    status: r.status,
    assignedPermissions: perms,
    createdAt: r.created_at,
  };
  if (includePassword) {
    base.password = r.password;
  }
  return base;
}

export class VolunteersController {
  /**
   * Public summary & approved roster (no passwords exposed)
   */
  static async listPublicApproved(_req: Request, res: Response) {
    try {
      const [approvedRes, totalRes] = await Promise.all([
        db.query("SELECT * FROM volunteers WHERE status = 'approved' ORDER BY created_at DESC"),
        db.query('SELECT COUNT(*)::int as total FROM volunteers'),
      ]);
      res.json({
        success: true,
        totalCount: totalRes.rows[0]?.total || 0,
        volunteers: approvedRes.rows.map((r) => mapVolunteerRow(r, false)),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch approved volunteers.' });
    }
  }

  /**
   * Staff Admin: List all volunteers
   */
  static async listAll(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteers ORDER BY created_at DESC');
      res.json({
        success: true,
        volunteers: result.rows.map((r) => mapVolunteerRow(r, true)),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to list volunteers.' });
    }
  }

  /**
   * Public Volunteer Registration
   */
  static async register(req: Request, res: Response) {
    try {
      const { fullName, email, mobile, rollNumber, photoUrl, course, branch, session, section } = req.body;
      if (!fullName || !email || !mobile || !rollNumber || !course || !branch) {
        return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
      }

      // Check volunteer gateway controls from site_settings
      const ctrlRes = await db.query("SELECT value_json FROM site_settings WHERE key = 'volunteer_controls'");
      if (ctrlRes.rows[0]?.value_json) {
        try {
          const ctrl = JSON.parse(ctrlRes.rows[0].value_json);
          if (ctrl.isOpen === false) {
            return res.status(403).json({
              success: false,
              message: ctrl.closedMsg || 'Student volunteer registrations have been temporarily closed by the Admin.',
            });
          }
          if (ctrl.maxLimit && Number(ctrl.maxLimit) > 0) {
            const countRes = await db.query('SELECT COUNT(*)::int as total FROM volunteers');
            if ((countRes.rows[0]?.total || 0) >= Number(ctrl.maxLimit)) {
              return res.status(403).json({
                success: false,
                message: ctrl.limitMsg || 'Maximum volunteer registration capacity has been reached.',
              });
            }
          }
        } catch {
          // ignore
        }
      }

      const cleanEmail = String(email).trim().toLowerCase();
      const dupRes = await db.query('SELECT id FROM volunteers WHERE LOWER(email) = $1', [cleanEmail]);
      if (dupRes.rows.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'A volunteer application with this email address already exists.',
        });
      }

      const cleanName = String(fullName).toLowerCase().replace(/[^a-z]/g, '');
      const cleanRoll = String(rollNumber).trim();
      const generatedPassword = `${cleanName}${cleanRoll}`;
      const id = `VOL-${Math.floor(1000 + Math.random() * 9000)}`;
      const defaultPerms = ['Registration & Helpdesk', 'Check-In & Badge Desk'];
      const now = new Date().toISOString();

      await db.query(
        `INSERT INTO volunteers (id, full_name, email, mobile, roll_number, photo_url, course, branch, session, section, status, assigned_permissions_json, password, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11, $12, $13, $14)`,
        [
          id,
          String(fullName).trim(),
          cleanEmail,
          String(mobile).trim(),
          cleanRoll,
          photoUrl || '',
          String(course).trim(),
          String(branch).trim(),
          session || '',
          section || '',
          JSON.stringify(defaultPerms),
          generatedPassword,
          now,
          now,
        ]
      );

      const created = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      res.status(201).json({
        success: true,
        volunteer: mapVolunteerRow(created.rows[0], true),
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to register volunteer.' });
    }
  }

  /**
   * Staff Admin: Approve Volunteer & Set Permissions/Password
   */
  static async approve(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { permissions, password } = req.body;

      const existingRes = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      const existing = existingRes.rows[0];
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Volunteer not found.' });
      }

      const now = new Date().toISOString();
      const finalPassword = password && String(password).trim() ? String(password).trim() : existing.password;
      const permsJson = Array.isArray(permissions)
        ? JSON.stringify(permissions)
        : existing.assigned_permissions_json || JSON.stringify(['Registration & Helpdesk']);

      await db.query(
        `UPDATE volunteers SET status = 'approved', assigned_permissions_json = $1, password = $2, updated_at = $3 WHERE id = $4`,
        [permsJson, finalPassword, now, id]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'VOLUNTEER_APPROVED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Approved volunteer ${existing.full_name} (${existing.email}).`,
          req.ip || '127.0.0.1',
        ]
      );

      const updated = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      res.json({ success: true, volunteer: mapVolunteerRow(updated.rows[0], true) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to approve volunteer.' });
    }
  }

  /**
   * Staff Admin: Reject Volunteer
   */
  static async reject(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const existingRes = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      const existing = existingRes.rows[0];
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Volunteer not found.' });
      }

      const now = new Date().toISOString();
      await db.query(`UPDATE volunteers SET status = 'rejected', updated_at = $1 WHERE id = $2`, [now, id]);

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'VOLUNTEER_REJECTED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Rejected volunteer application ${existing.full_name} (${id}).`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({ success: true, message: 'Volunteer application rejected.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to reject volunteer.' });
    }
  }

  /**
   * Volunteer Login
   */
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
      }

      const result = await db.query(
        "SELECT * FROM volunteers WHERE LOWER(email) = LOWER($1) AND password = $2 AND status = 'approved'",
        [String(email).trim(), String(password).trim()]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.',
        });
      }

      res.json({ success: true, volunteer: mapVolunteerRow(result.rows[0], true) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Volunteer login failed.' });
    }
  }
}
