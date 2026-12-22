import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendMail } from '../services/mail.service';
import { signToken } from '../utils/jwt';

function mapVolunteerRow(r: any) {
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
        volunteers: approvedRes.rows.map((r) => {
          const mapped = mapVolunteerRow(r);
          // Public roster must not expose private email or mobile
          const { email: _e, mobile: _m, ...publicFields } = mapped;
          return publicFields;
        }),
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
        volunteers: result.rows.map((r) => mapVolunteerRow(r)),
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

      const cleanRoll = String(rollNumber).trim();
      const generatedPassword = crypto.randomBytes(6).toString('base64url');
      const hashedPassword = bcrypt.hashSync(generatedPassword, 10);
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
          hashedPassword,
          now,
          now,
        ]
      );

      const created = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      res.status(201).json({
        success: true,
        volunteer: mapVolunteerRow(created.rows[0]),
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
      const finalPassword = password && String(password).trim()
        ? bcrypt.hashSync(String(password).trim(), 10)
        : (String(existing.password || '').startsWith('$2') ? existing.password : bcrypt.hashSync(String(existing.password || crypto.randomBytes(6).toString('base64url')), 10));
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
      res.json({ success: true, volunteer: mapVolunteerRow(updated.rows[0]) });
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
   * Staff Admin: Reset Volunteer Password (stores bcrypt hash only and emails new password)
   */
  static async resetPassword(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const existingRes = await db.query('SELECT * FROM volunteers WHERE id = $1', [id]);
      const vol = existingRes.rows[0];
      if (!vol) {
        return res.status(404).json({ success: false, message: 'Volunteer not found.' });
      }

      const newPlainPassword = crypto.randomBytes(6).toString('base64url');
      const newHash = bcrypt.hashSync(newPlainPassword, 10);
      const now = new Date().toISOString();

      await db.query('UPDATE volunteers SET password = $1, updated_at = $2 WHERE id = $3', [
        newHash,
        now,
        id,
      ]);

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'VOLUNTEER_PASSWORD_RESET', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Reset password and emailed credentials to volunteer ${vol.full_name} (${id}).`,
          req.ip || '127.0.0.1',
        ]
      );

      const mailRes = await sendMail('custom', {
        to: vol.email,
        name: vol.full_name,
        subject: 'ETIMS 2027 Volunteer Portal — Password Reset',
        text: `Dear ${vol.full_name},\n\nYour ETIMS 2027 Volunteer Portal password has been reset by the organizing committee.\n\nLogin Email: ${vol.email}\nNew Password: ${newPlainPassword}\n\nPlease keep these credentials confidential.\n\nETIMS 2027 Organizing Committee\nNSIT Bihta, Patna`,
        html: `<div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;"><h2 style="color:#7A1F3D;margin-top:0;">Volunteer Password Reset</h2><p>Dear <strong>${vol.full_name}</strong>,</p><p>Your ETIMS 2027 Volunteer Portal password has been reset by the organizing committee.</p><div style="background:#f8fafc;border:1px solid #cbd5e1;padding:14px;border-radius:6px;margin:14px 0;"><div><strong>Login Email:</strong> ${vol.email}</div><div><strong>New Password:</strong> <code>${newPlainPassword}</code></div></div><p style="font-size:13px;color:#475569;">Please keep these credentials confidential and sign in at the staff/volunteer login page.</p></div>`,
      });

      res.json({
        success: true,
        emailSent: mailRes.success,
        message: mailRes.success
          ? `A new password was generated, hashed, and emailed to ${vol.email}.`
          : `Password was reset and securely hashed, but email delivery failed for ${vol.email}. Check Email Logs.`,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to reset volunteer password.' });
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
        "SELECT * FROM volunteers WHERE LOWER(email) = LOWER($1) AND status = 'approved'",
        [String(email).trim()]
      );
      const vol = result.rows[0];
      if (!vol) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.',
        });
      }

      const stored = String(vol.password || '');
      const input = String(password).trim();
      let isMatch = false;
      if (stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$')) {
        isMatch = bcrypt.compareSync(input, stored);
      } else {
        isMatch = stored === input;
        if (isMatch) {
          const upgradedHash = bcrypt.hashSync(input, 10);
          await db.query('UPDATE volunteers SET password = $1, updated_at = $2 WHERE id = $3', [
            upgradedHash,
            new Date().toISOString(),
            vol.id,
          ]);
        }
      }

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.',
        });
      }

      const token = signToken({
        userId: vol.id,
        email: vol.email,
        role: 'VOLUNTEER',
        name: vol.full_name,
      });

      res.json({ success: true, token, volunteer: mapVolunteerRow(vol) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Volunteer login failed.' });
    }
  }

  /**
   * Logged-in Volunteer: Get own latest status and assigned permissions from PostgreSQL
   */
  static async getMyProfile(req: AuthRequest, res: Response) {
    try {
      const volId = req.user?.userId;
      if (!volId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await db.query('SELECT * FROM volunteers WHERE id = $1', [volId]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Volunteer profile not found.' });
      }
      res.json({ success: true, volunteer: mapVolunteerRow(result.rows[0]) });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load volunteer profile.' });
    }
  }

  /**
   * Registration Helpdesk: Search participant & registration status (strict privacy: no PII/financials)
   */
  static async helpdeskSearch(req: AuthRequest, res: Response) {
    try {
      const q = String(req.query.q || '').trim();
      const queryStr = `%${q}%`;
      const result = await db.query(
        `SELECT r.id as registration_id, r.category_name, r.payment_status, r.is_checked_in, r.receipt_number,
                u.name as participant_name, dp.institution, dp.delegate_type, dp.participant_code, dp.dietary_preference, dp.profile_json
         FROM registrations_visible r
         LEFT JOIN users u ON r.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
         WHERE r.id ILIKE $1 OR u.name ILIKE $1 OR dp.institution ILIKE $1 OR dp.participant_code ILIKE $1
         ORDER BY r.created_at DESC
         LIMIT 25`,
        [queryStr]
      );

      const participants = result.rows.map(row => {
        let parsed: Record<string, any> = {};
        if (row.profile_json) {
          try {
            parsed = JSON.parse(row.profile_json);
          } catch {
            parsed = {};
          }
        }
        const mealPref = parsed.mealPreference || row.dietary_preference || 'Vegetarian';
        const mealNeeded =
          parsed.mealNeeded === false || String(mealPref).toLowerCase() === 'no_meal' ? false : true;
        return {
          registrationId: row.registration_id,
          participantCode: row.participant_code || parsed.participantCode || '',
          name: row.participant_name || 'Registered Attendee',
          institution: row.institution || 'NSIT Bihta',
          category: row.category_name || 'Participant',
          paymentStatus: row.payment_status || 'PENDING',
          isCheckedIn: Number(row.is_checked_in) === 1,
          receiptNumber: row.receipt_number || 'Pending',
          mealNeeded,
          mealPreference: mealPref,
          accommodationStatus: parsed.accommodationStatus || (parsed.accommodationNeeded ? 'PENDING' : undefined),
          photoUrl: parsed.photoUrl || undefined,
        };
      });

      res.json({ success: true, participants });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Helpdesk search failed.' });
    }
  }

  static async getHelpdeskQueries(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_helpdesk ORDER BY created_at DESC');
      res.json({ success: true, queries: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch help queries.' });
    }
  }

  static async createHelpdeskQuery(req: AuthRequest, res: Response) {
    try {
      const { participantQuery, participantName, category } = req.body;
      if (!participantQuery || !participantName) {
        return res.status(400).json({ success: false, message: 'Query and participant name are required.' });
      }
      const id = `HLP-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_helpdesk (id, participant_query, participant_name, category, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'OPEN', $5, $6)`,
        [id, String(participantQuery).trim(), String(participantName).trim(), category || 'General Help', now, now]
      );
      const created = await db.query('SELECT * FROM volunteer_helpdesk WHERE id = $1', [id]);
      res.json({ success: true, query: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create help query.' });
    }
  }

  static async resolveHelpdeskQuery(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { answerNote } = req.body;
      const staffName = req.user?.name || 'Volunteer Staff';
      const now = new Date().toISOString();
      await db.query(
        `UPDATE volunteer_helpdesk SET status = 'RESOLVED', answered_by = $1, answer_note = $2, updated_at = $3 WHERE id = $4`,
        [staffName, answerNote || 'Resolved by helpdesk', now, id]
      );
      res.json({ success: true, message: 'Help query marked resolved.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to resolve query.' });
    }
  }

  /**
   * Hall & Sessions: Manage sessions, halls, timings, update status and report problems
   */
  static async getSessions(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_sessions ORDER BY timing ASC');
      res.json({ success: true, sessions: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch sessions.' });
    }
  }

  static async createSession(req: AuthRequest, res: Response) {
    try {
      const { title, hall, timing } = req.body;
      if (!title || !hall || !timing) {
        return res.status(400).json({ success: false, message: 'Title, hall, and timing are required.' });
      }
      const id = `SES-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_sessions (id, title, hall, timing, status, updated_at)
         VALUES ($1, $2, $3, $4, 'SCHEDULED', $5)`,
        [id, String(title).trim(), String(hall).trim(), String(timing).trim(), now]
      );
      const created = await db.query('SELECT * FROM volunteer_sessions WHERE id = $1', [id]);
      res.json({ success: true, session: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create session.' });
    }
  }

  static async updateSessionStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, problemReport } = req.body;
      const now = new Date().toISOString();
      await db.query(
        `UPDATE volunteer_sessions SET status = COALESCE($1, status), problem_report = COALESCE($2, problem_report), updated_at = $3 WHERE id = $4`,
        [status || null, problemReport !== undefined ? problemReport : null, now, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_sessions WHERE id = $1', [id]);
      res.json({ success: true, session: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update session status.' });
    }
  }

  /**
   * AV & IT Support: Create request by hall, accept it, mark resolved
   */
  static async getAvItRequests(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_avit ORDER BY created_at DESC');
      res.json({ success: true, requests: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch AV/IT requests.' });
    }
  }

  static async createAvItRequest(req: AuthRequest, res: Response) {
    try {
      const { hall, issueDesc } = req.body;
      if (!hall || !issueDesc) {
        return res.status(400).json({ success: false, message: 'Hall and issue description are required.' });
      }
      const id = `AV-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_avit (id, hall, issue_desc, status, created_at)
         VALUES ($1, $2, $3, 'PENDING', $4)`,
        [id, String(hall).trim(), String(issueDesc).trim(), now]
      );
      const created = await db.query('SELECT * FROM volunteer_avit WHERE id = $1', [id]);
      res.json({ success: true, request: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create AV/IT request.' });
    }
  }

  static async updateAvItStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const volName = req.user?.name || 'Volunteer';
      await db.query(
        `UPDATE volunteer_avit SET status = $1, assigned_volunteer = COALESCE($2, assigned_volunteer) WHERE id = $3`,
        [status || 'IN_PROGRESS', status === 'IN_PROGRESS' ? volName : null, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_avit WHERE id = $1', [id]);
      res.json({ success: true, request: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update AV/IT request status.' });
    }
  }

  /**
   * Hospitality: Admin adds guests and arrival times, volunteers mark received
   */
  static async getHospitalityGuests(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_hospitality ORDER BY arrival_time ASC');
      res.json({ success: true, guests: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch hospitality guests.' });
    }
  }

  static async createHospitalityGuest(req: AuthRequest, res: Response) {
    try {
      const { guestName, affiliation, arrivalTime } = req.body;
      if (!guestName || !arrivalTime) {
        return res.status(400).json({ success: false, message: 'Guest name and arrival time are required.' });
      }
      const id = `GST-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_hospitality (id, guest_name, affiliation, arrival_time, is_received, created_at)
         VALUES ($1, $2, $3, $4, 0, $5)`,
        [id, String(guestName).trim(), String(affiliation || 'VIP Guest').trim(), String(arrivalTime).trim(), now]
      );
      const created = await db.query('SELECT * FROM volunteer_hospitality WHERE id = $1', [id]);
      res.json({ success: true, guest: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create guest record.' });
    }
  }

  static async markGuestReceived(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const volName = req.user?.name || 'Volunteer';
      await db.query(
        `UPDATE volunteer_hospitality SET is_received = 1, received_by = $1 WHERE id = $2`,
        [volName, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_hospitality WHERE id = $1', [id]);
      res.json({ success: true, guest: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to mark guest received.' });
    }
  }

  /**
   * Photography & Outreach: Upload photo to Vercel Blob with caption and session tag (pending admin approval)
   */
  static async getPhotos(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_photos ORDER BY created_at DESC');
      res.json({ success: true, photos: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch photos.' });
    }
  }

  static async uploadPhoto(req: AuthRequest, res: Response) {
    try {
      const { title, sessionTag } = req.body;
      const file = req.file;
      if (!file || !title || !sessionTag) {
        return res.status(400).json({ success: false, message: 'Photo file, title, and session tag are required.' });
      }

      // Type and size limits (Max 5MB image)
      if (file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ success: false, message: 'Image size exceeds 5MB limit.' });
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
        return res.status(400).json({ success: false, message: 'Only JPEG, PNG, or WEBP image formats are accepted.' });
      }

      const b = file.buffer;
      const isJpg = b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
      const isPng = b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
      const isWebp = b.length >= 12 && b.slice(0, 4).toString('ascii') === 'RIFF' && b.slice(8, 12).toString('ascii') === 'WEBP';
      if (!isJpg && !isPng && !isWebp) {
        return res.status(400).json({ success: false, message: 'Invalid image file content.' });
      }

      const photoDataUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

      const id = `PHO-${Date.now().toString(36).toUpperCase()}`;
      const volName = req.user?.name || 'Volunteer Photographer';
      const now = new Date().toISOString();

      await db.query(
        `INSERT INTO volunteer_photos (id, title, session_tag, photo_url, status, uploaded_by, created_at)
         VALUES ($1, $2, $3, $4, 'PENDING_APPROVAL', $5, $6)`,
        [id, String(title).trim(), String(sessionTag).trim(), photoDataUrl, volName, now]
      );

      const created = await db.query('SELECT * FROM volunteer_photos WHERE id = $1', [id]);
      res.json({ success: true, photo: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to upload photo.' });
    }
  }

  static async updatePhotoStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await db.query(
        `UPDATE volunteer_photos SET status = $1 WHERE id = $2`,
        [status || 'APPROVED', id]
      );
      const updated = await db.query('SELECT * FROM volunteer_photos WHERE id = $1', [id]);
      res.json({ success: true, photo: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update photo moderation status.' });
    }
  }

  /**
   * Volunteer Notices: Admin creates, edits, deletes notices for all or one duty, with urgent flag
   */
  static async getVolunteerNotices(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_notices ORDER BY created_at DESC');
      res.json({ success: true, notices: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch volunteer notices.' });
    }
  }

  static async createVolunteerNotice(req: AuthRequest, res: Response) {
    try {
      const { title, message, targetDuty, isUrgent } = req.body;
      if (!title || !message) {
        return res.status(400).json({ success: false, message: 'Notice title and message are required.' });
      }
      const id = `VNOT-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_notices (id, title, message, target_duty, is_urgent, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, String(title).trim(), String(message).trim(), targetDuty || 'ALL', isUrgent ? 1 : 0, now]
      );
      const created = await db.query('SELECT * FROM volunteer_notices WHERE id = $1', [id]);
      res.json({ success: true, notice: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create volunteer notice.' });
    }
  }

  static async updateVolunteerNotice(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { title, message, targetDuty, isUrgent } = req.body;
      await db.query(
        `UPDATE volunteer_notices SET title = COALESCE($1, title), message = COALESCE($2, message), target_duty = COALESCE($3, target_duty), is_urgent = COALESCE($4, is_urgent) WHERE id = $5`,
        [title || null, message || null, targetDuty || null, isUrgent !== undefined ? (isUrgent ? 1 : 0) : null, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_notices WHERE id = $1', [id]);
      res.json({ success: true, notice: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update volunteer notice.' });
    }
  }

  static async deleteVolunteerNotice(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      await db.query('DELETE FROM volunteer_notices WHERE id = $1', [id]);
      res.json({ success: true, message: 'Volunteer notice deleted successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to delete volunteer notice.' });
    }
  }

  /**
   * Team SOS Alerts: Volunteers broadcast help alerts with location, others accept ("I'm coming") or solve
   */
  static async getSosAlerts(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query('SELECT * FROM volunteer_sos ORDER BY created_at DESC');
      res.json({ success: true, alerts: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch team alerts.' });
    }
  }

  static async createSosAlert(req: AuthRequest, res: Response) {
    try {
      const { location, message } = req.body;
      if (!location || !message) {
        return res.status(400).json({ success: false, message: 'Location and message are required.' });
      }
      const id = `SOS-${Date.now().toString(36).toUpperCase()}`;
      const volName = req.user?.name || 'Volunteer';
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_sos (id, location, message, raised_by, status, created_at)
         VALUES ($1, $2, $3, $4, 'ACTIVE', $5)`,
        [id, String(location).trim(), String(message).trim(), volName, now]
      );
      const created = await db.query('SELECT * FROM volunteer_sos WHERE id = $1', [id]);
      res.json({ success: true, alert: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to create SOS alert.' });
    }
  }

  static async updateSosStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const volName = req.user?.name || 'Volunteer';
      await db.query(
        `UPDATE volunteer_sos SET status = $1, accepted_by = COALESCE($2, accepted_by) WHERE id = $3`,
        [status === 'SOLVED' ? 'SOLVED' : 'ACCEPTED', status === 'SOLVED' ? null : volName, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_sos WHERE id = $1', [id]);
      res.json({ success: true, alert: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update team alert status.' });
    }
  }

  /**
   * Ask Admin: Volunteer sends query, admin replies and closes it
   */
  static async getVolunteerQueries(req: AuthRequest, res: Response) {
    try {
      const volId = req.user?.userId;
      const isStaff = ['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(req.user?.role || '');
      const queryStr = isStaff ? 'SELECT * FROM volunteer_queries ORDER BY created_at DESC' : 'SELECT * FROM volunteer_queries WHERE volunteer_id = $1 ORDER BY created_at DESC';
      const params = isStaff ? [] : [volId];
      const result = await db.query(queryStr, params);
      res.json({ success: true, queries: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch volunteer queries.' });
    }
  }

  static async createVolunteerQuery(req: AuthRequest, res: Response) {
    try {
      const { queryText } = req.body;
      if (!queryText) {
        return res.status(400).json({ success: false, message: 'Query text is required.' });
      }
      const id = `QRI-${Date.now().toString(36).toUpperCase()}`;
      const volId = req.user?.userId || 'vol_unknown';
      const volName = req.user?.name || 'Volunteer';
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_queries (id, volunteer_id, volunteer_name, query_text, status, created_at)
         VALUES ($1, $2, $3, $4, 'OPEN', $5)`,
        [id, volId, volName, String(queryText).trim(), now]
      );
      const created = await db.query('SELECT * FROM volunteer_queries WHERE id = $1', [id]);
      res.json({ success: true, query: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to submit query to admin.' });
    }
  }

  static async replyVolunteerQuery(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { adminReply, status } = req.body;
      const now = new Date().toISOString();
      await db.query(
        `UPDATE volunteer_queries SET admin_reply = COALESCE($1, admin_reply), status = COALESCE($2, status), replied_at = $3 WHERE id = $4`,
        [adminReply || null, status || 'CLOSED', now, id]
      );
      const updated = await db.query('SELECT * FROM volunteer_queries WHERE id = $1', [id]);
      res.json({ success: true, query: updated.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to reply to volunteer query.' });
    }
  }

  /**
   * Extras: My Day shifts, attendance, lost & found, emergency contacts, venue guide
   */
  static async getExtras(req: AuthRequest, res: Response) {
    try {
      const { itemType } = req.query;
      let queryStr = 'SELECT * FROM volunteer_extras';
      const params: any[] = [];
      if (itemType) {
        queryStr += ' WHERE item_type = $1';
        params.push(String(itemType));
      }
      queryStr += ' ORDER BY created_at DESC';
      const result = await db.query(queryStr, params);
      res.json({ success: true, items: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch volunteer extras.' });
    }
  }

  static async createExtraItem(req: AuthRequest, res: Response) {
    try {
      const { itemType, detailsJson } = req.body;
      if (!itemType || !detailsJson) {
        return res.status(400).json({ success: false, message: 'Item type and details are required.' });
      }
      const id = `EXT-${Date.now().toString(36).toUpperCase()}`;
      const volId = req.user?.userId || 'vol_unknown';
      const now = new Date().toISOString();
      await db.query(
        `INSERT INTO volunteer_extras (id, volunteer_id, item_type, details_json, created_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, volId, String(itemType).trim(), typeof detailsJson === 'string' ? detailsJson : JSON.stringify(detailsJson), now]
      );
      const created = await db.query('SELECT * FROM volunteer_extras WHERE id = $1', [id]);
      res.json({ success: true, item: created.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to save record.' });
    }
  }
}
