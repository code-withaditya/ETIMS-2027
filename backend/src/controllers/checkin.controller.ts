import { Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { parseAndVerifyQrPayload } from '../utils/qrChecksum';

export class CheckinController {
  /**
   * Scan & Verify QR Pass Check-in (Preserves ETIMS27 QR checksum & logs to PostgreSQL)
   */
  static async scanCheckin(req: AuthRequest, res: Response) {
    try {
      const { rawPayload } = req.body;
      const staffId = req.user?.userId || 'staff_gate';
      const staffName = req.user?.name || 'Gate Volunteer';

      if (!rawPayload) {
        return res.status(400).json({
          success: false,
          status: 'INVALID',
          message: 'No QR code payload received.',
        });
      }

      const rawInput = String(rawPayload).trim();
      let registrationId = rawInput;
      let isLegacyPass = false;

      // 1. Verify structure and cryptographic checksum
      const verifyResult = parseAndVerifyQrPayload(rawInput);
      if (verifyResult.isValidFormat && verifyResult.registrationId) {
        registrationId = verifyResult.registrationId;
        isLegacyPass = Boolean(verifyResult.isLegacy);
      } else {
        // Allow direct REG-2027-... / REG-ETIMS27-... or email lookup if manually typed
        const match = rawInput.match(/REG-(?:ETIMS27|2027)-[A-Z0-9-]+/i);
        if (match) {
          registrationId = match[0];
          isLegacyPass = true;
        }
      }

      // 2. Lookup Registration Record (by id, delegate_id, or email)
      const regRes = await db.query(
        `SELECT r.*, u.name as delegate_name, u.email as delegate_email, u.mobile as delegate_mobile,
                dp.institution, dp.delegate_type, dp.department
         FROM registrations_visible r
         LEFT JOIN users u ON r.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
         WHERE LOWER(r.id) = LOWER($1)
            OR LOWER(r.delegate_id) = LOWER($1)
            OR LOWER(u.email) = LOWER($1)
         LIMIT 1`,
        [registrationId]
      );
      const reg = regRes.rows[0];

      if (!reg) {
        await db.query(
          `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
           VALUES ($1, $2, $3, $4, $5, 'SCAN_UNKNOWN_PASS', $6, $7)`,
          [
            `audit_${Date.now()}`,
            new Date().toISOString(),
            staffId,
            staffName,
            req.user?.role || 'STAFF',
            `Pass ID not found in database: ${registrationId}`,
            req.ip || '127.0.0.1',
          ]
        );
        return res.status(404).json({
          success: false,
          status: 'INVALID',
          message: verifyResult.error || `Pass ID or QR payload "${rawInput.slice(0, 28)}" not found in database.`,
        });
      }

      const isPaidOrVerified = ['VERIFIED', 'SUCCESS', 'paid'].includes(reg.payment_status);
      if (!isPaidOrVerified) {
        return res.status(400).json({
          success: false,
          status: 'INVALID',
          message: `Pass invalid: Registration fee payment is ${reg.payment_status}.`,
        });
      }

      const now = new Date().toISOString();

      // 3. Check if already checked in
      if (Number(reg.is_checked_in) === 1) {
        await db.query(
          `INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
           VALUES ($1, $2, $3, $4, 'DUPLICATE', $5)`,
          [`chk_${Date.now()}`, reg.id, staffName, now, rawInput]
        );

        await db.query(
          `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
           VALUES ($1, $2, $3, $4, $5, 'SCAN_DUPLICATE', $6, $7)`,
          [
            `audit_${Date.now()}`,
            now,
            staffId,
            staffName,
            req.user?.role || 'STAFF',
            `Duplicate scan for ${reg.delegate_name} (${reg.id})`,
            req.ip || '127.0.0.1',
          ]
        );

        return res.json({
          success: true,
          status: 'DUPLICATE',
          message: 'Delegate has already checked in!',
          delegate: {
            registrationId: reg.id,
            delegateId: reg.delegate_id,
            name: reg.delegate_name,
            email: reg.delegate_email,
            institution: reg.institution,
            category: reg.category_name,
            firstCheckinTime: reg.checkin_timestamp,
          },
        });
      }

      // 4. Mark Checked In
      await db.query(
        `UPDATE registrations SET
           is_checked_in = 1,
           checkin_timestamp = $1,
           updated_at = $2
         WHERE id = $3`,
        [now, now, reg.id]
      );

      const logId = `chk_${Date.now()}`;
      await db.query(
        `INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
         VALUES ($1, $2, $3, $4, 'SUCCESS', $5)`,
        [logId, reg.id, staffName, now, rawInput]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'GATE_CHECKIN', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          staffId,
          staffName,
          req.user?.role || 'VOLUNTEER_COORDINATOR',
          `Checked in delegate ${reg.delegate_name} (${reg.id}) [${isLegacyPass ? 'Legacy Pass' : 'Current Pass'}].`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({
        success: true,
        status: 'SUCCESS',
        message: `Check-in confirmed successfully! Welcome ${reg.delegate_name} to ETIMS 2027.`,
        checkinLogId: logId,
        delegate: {
          registrationId: reg.id,
          delegateId: reg.delegate_id,
          name: reg.delegate_name,
          email: reg.delegate_email,
          institution: reg.institution,
          category: reg.category_name,
          checkinTimestamp: now,
        },
      });
    } catch (error: any) {
      console.error('[CheckinController.scanCheckin Error]:', error);
      res.status(500).json({ success: false, status: 'INVALID', message: error.message || 'Check-in error.' });
    }
  }

  /**
   * Undo check-in within 60s
   */
  static async undoCheckin(req: AuthRequest, res: Response) {
    try {
      const { registrationId } = req.body;
      const staffId = req.user?.userId || 'staff';
      const staffName = req.user?.name || 'Staff';

      const regRes = await db.query('SELECT * FROM registrations WHERE id = $1', [registrationId]);
      const reg = regRes.rows[0];
      if (!reg) {
        return res.status(404).json({ success: false, message: 'Registration not found.' });
      }

      if (reg.checkin_timestamp) {
        const diffSeconds = (Date.now() - new Date(reg.checkin_timestamp).getTime()) / 1000;
        if (diffSeconds > 60) {
          return res.status(400).json({ success: false, message: 'Undo window (60s) has expired.' });
        }
      }

      const now = new Date().toISOString();

      await db.query(
        `UPDATE registrations SET
           is_checked_in = 0,
           checkin_timestamp = NULL,
           updated_at = $1
         WHERE id = $2`,
        [now, registrationId]
      );

      await db.query(
        `INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
         VALUES ($1, $2, $3, $4, 'UNDONE', 'Check-in canceled by staff.')`,
        [`chk_${Date.now()}`, registrationId, staffName, now]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'GATE_CHECKIN_UNDO', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          staffId,
          staffName,
          req.user?.role || 'VOLUNTEER_COORDINATOR',
          `Reverted check-in status for delegate registration ${registrationId}.`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({
        success: true,
        message: `Check-in for registration ${registrationId} successfully undone.`,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to undo check-in.' });
    }
  }

  /**
   * Get Gate Check-in Stats + Recent PostgreSQL Check-in Logs
   */
  static async getStats(_req: AuthRequest, res: Response) {
    try {
      const statsRes = await db.query(`
        SELECT
          COUNT(DISTINCT COALESCE(delegate_id, id))::int as total_registered,
          COUNT(*) FILTER (WHERE payment_status IN ('VERIFIED', 'SUCCESS', 'paid'))::int as total_paid,
          COUNT(*) FILTER (WHERE is_checked_in = 1)::int as checked_in_count,
          COUNT(*) FILTER (WHERE is_checked_in = 0 AND payment_status IN ('VERIFIED', 'SUCCESS', 'paid'))::int as pending_checkin_count
        FROM registrations_visible
      `);
      const stats = statsRes.rows[0] || {};

      const recentLogsRes = await db.query(`
        SELECT cl.*, r.category_name, u.name as delegate_name
        FROM checkin_logs cl
        LEFT JOIN registrations r ON cl.registration_id = r.id
        LEFT JOIN users u ON r.delegate_id = u.id
        ORDER BY cl.scanned_at DESC
        LIMIT 30
      `);

      res.json({
        success: true,
        stats: {
          totalRegistered: stats.total_registered || 0,
          totalPaid: stats.total_paid || 0,
          checkedIn: stats.checked_in_count || 0,
          checkedInCount: stats.checked_in_count || 0,
          pendingCheckin: stats.pending_checkin_count || 0,
        },
        recentLogs: recentLogsRes.rows,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load check-in stats.' });
    }
  }
}
