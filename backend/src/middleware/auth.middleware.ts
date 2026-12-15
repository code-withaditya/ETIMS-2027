import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt';
import { pool as db } from '../db/databasePg';

export interface AuthRequest extends Request {
  user?: TokenPayload;
  file?: Express.Multer.File;
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
  }

  req.user = payload;
  next();
}

export function requireRole(...allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role) && req.user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Role '${req.user.role}' is not authorized for this resource.`
      });
    }

    next();
  };
}

export function requireStaff(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Staff authentication required.' });
  }

  if (req.user.role === 'DELEGATE' || req.user.role === 'VOLUNTEER') {
    return res.status(403).json({ success: false, message: 'Access denied. Staff Admin privileges required.' });
  }

  next();
}

/**
 * Allows Staff Admins OR approved Volunteers (optionally restricted to specific duty keywords).
 * Blocks Participants (DELEGATE) and unapproved/suspended volunteers.
 */
export function requireApprovedVolunteer(dutyKeywords?: string[]) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (req.user.role === 'DELEGATE') {
      return res.status(403).json({ success: false, message: 'Forbidden: Participants cannot access Volunteer resources.' });
    }
    if (['SUPER_ADMIN', 'ADMIN', 'STAFF', 'FINANCE'].includes(req.user.role)) {
      return next();
    }
    if (req.user.role !== 'VOLUNTEER') {
      return res.status(403).json({ success: false, message: 'Forbidden: Invalid role.' });
    }

    try {
      const volRes = await db.query(
        'SELECT status, assigned_permissions_json FROM volunteers WHERE id = $1 LIMIT 1',
        [req.user.userId]
      );
      const vol = volRes.rows[0];
      if (!vol || String(vol.status).toLowerCase() !== 'approved') {
        return res.status(403).json({
          success: false,
          message: 'Your volunteer account is not currently approved for duty access.',
        });
      }

      if (dutyKeywords && dutyKeywords.length > 0) {
        let perms: string[] = [];
        try {
          perms = JSON.parse(vol.assigned_permissions_json || '[]');
        } catch {
          perms = [];
        }
        const permsLower = perms.map((p) => String(p).toLowerCase());
        const hasDuty = permsLower.some((p) => dutyKeywords.some((kw) => p.includes(kw.toLowerCase())));
        if (!hasDuty) {
          return res.status(403).json({
            success: false,
            message: 'Access denied: This duty is not assigned to your volunteer profile.',
          });
        }
      }

      next();
    } catch (err) {
      console.error('[requireApprovedVolunteer Error]', err);
      res.status(500).json({ success: false, message: 'Failed to verify volunteer duty authorization.' });
    }
  };
}
