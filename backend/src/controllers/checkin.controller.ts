import { Response } from 'express';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { parseAndVerifyQrPayload } from '../utils/qrChecksum';

export class CheckinController {
  /**
   * Scan & Verify QR Pass Check-in
   */
  static scanCheckin(req: AuthRequest, res: Response) {
    const { rawPayload } = req.body;
    const staffId = req.user?.userId || 'staff_gate';
    const staffName = req.user?.name || 'Gate Volunteer';

    if (!rawPayload) {
      return res.status(400).json({
        success: false,
        status: 'INVALID',
        message: 'No QR code payload received.'
      });
    }

    // 1. Verify structure and cryptographic checksum
    const verifyResult = parseAndVerifyQrPayload(rawPayload);
    if (!verifyResult.isValidFormat || !verifyResult.registrationId) {
      return res.status(400).json({
        success: false,
        status: 'INVALID',
        message: verifyResult.error || 'QR pass verification failed. Invalid barcode signature.'
      });
    }

    // 2. Lookup Registration Record
    const reg = db.prepare(`
      SELECT r.*, u.name as delegate_name, u.email as delegate_email, u.mobile as delegate_mobile,
             dp.institution, dp.delegate_type, dp.department
      FROM registrations r
      LEFT JOIN users u ON r.delegate_id = u.id
      LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
      WHERE r.id = ?
    `).get(verifyResult.registrationId) as any;

    if (!reg) {
      return res.status(404).json({
        success: false,
        status: 'INVALID',
        message: `Registration record ${verifyResult.registrationId} not found in database.`
      });
    }

    if (reg.payment_status !== 'SUCCESS') {
      return res.status(400).json({
        success: false,
        status: 'INVALID',
        message: `Pass invalid: Registration fee payment is ${reg.payment_status}.`
      });
    }

    const now = new Date().toISOString();

    // 3. Check if already checked in
    if (reg.is_checked_in === 1) {
      // Log duplicate attempt
      db.prepare(`
        INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
        VALUES (?, ?, ?, ?, 'DUPLICATE', ?)
      `).run(`chk_${Date.now()}`, reg.id, staffId, now, rawPayload);

      return res.json({
        success: true,
        status: 'DUPLICATE',
        message: `Delegate has already checked in!`,
        delegate: {
          registrationId: reg.id,
          name: reg.delegate_name,
          institution: reg.institution,
          category: reg.category_name,
          firstCheckinTime: reg.checkin_timestamp
        }
      });
    }

    // 4. Mark Checked In (First time)
    db.prepare(`
      UPDATE registrations SET
        is_checked_in = 1,
        checkin_timestamp = ?,
        updated_at = ?
      WHERE id = ?
    `).run(now, now, reg.id);

    // Record check-in log
    const logId = `chk_${Date.now()}`;
    db.prepare(`
      INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
      VALUES (?, ?, ?, ?, 'SUCCESS', ?)
    `).run(logId, reg.id, staffId, now, rawPayload);

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'GATE_CHECKIN', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      staffId,
      staffName,
      req.user?.role || 'VOLUNTEER_COORDINATOR',
      `Checked in delegate ${reg.delegate_name} (${reg.id}).`,
      req.ip || '127.0.0.1'
    );

    res.json({
      success: true,
      status: 'SUCCESS',
      message: 'Check-in confirmed successfully! Welcome to ETIMS 2027.',
      checkinLogId: logId,
      delegate: {
        registrationId: reg.id,
        name: reg.delegate_name,
        institution: reg.institution,
        category: reg.category_name,
        checkinTimestamp: now
      }
    });
  }

  /**
   * Undo check-in within 60s
   */
  static undoCheckin(req: AuthRequest, res: Response) {
    const { registrationId } = req.body;
    const staffId = req.user?.userId || 'staff';
    const staffName = req.user?.name || 'Staff';

    const reg = db.prepare('SELECT * FROM registrations WHERE id = ?').get(registrationId) as any;
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE registrations SET
        is_checked_in = 0,
        checkin_timestamp = NULL,
        updated_at = ?
      WHERE id = ?
    `).run(now, registrationId);

    // Record in checkin_logs
    db.prepare(`
      INSERT INTO checkin_logs (id, registration_id, scanned_by, scanned_at, status, raw_payload)
      VALUES (?, ?, ?, ?, 'UNDONE', 'Check-in canceled by staff.')
    `).run(`chk_${Date.now()}`, registrationId, staffId, now);

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'GATE_CHECKIN_UNDO', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      staffId,
      staffName,
      req.user?.role || 'VOLUNTEER_COORDINATOR',
      `Reverted check-in status for delegate registration ${registrationId}.`,
      req.ip || '127.0.0.1'
    );

    res.json({
      success: true,
      message: `Check-in for registration ${registrationId} successfully undone.`
    });
  }

  /**
   * Get Gate Check-in Stats
   */
  static getStats(_req: AuthRequest, res: Response) {
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_registered,
        SUM(CASE WHEN is_checked_in = 1 THEN 1 ELSE 0 END) as checked_in_count,
        SUM(CASE WHEN is_checked_in = 0 AND payment_status = 'SUCCESS' THEN 1 ELSE 0 END) as pending_checkin_count
      FROM registrations
      WHERE payment_status = 'SUCCESS'
    `).get() as any;

    const recentLogs = db.prepare(`
      SELECT cl.*, r.category_name, u.name as delegate_name
      FROM checkin_logs cl
      LEFT JOIN registrations r ON cl.registration_id = r.id
      LEFT JOIN users u ON r.delegate_id = u.id
      ORDER BY cl.scanned_at DESC
      LIMIT 20
    `).all();

    res.json({
      success: true,
      stats: {
        totalRegistered: stats.total_registered || 0,
        checkedIn: stats.checked_in_count || 0,
        pendingCheckin: stats.pending_checkin_count || 0
      },
      recentLogs
    });
  }
}
