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

  /**
   * Scan & Verify Participant Meal QR (Controlled by registration_form_config.meal.mealQrEnabled)
   */
  static async scanMealQr(req: AuthRequest, res: Response) {
    try {
      const { rawPayload, mealSlot } = req.body || {};
      const slot = String(mealSlot || 'Day 1 Lunch').trim();
      const scannerName = req.user?.name || 'Hospitality Team';
      const scannerId = req.user?.userId || 'staff_meal';

      // Check admin toggle for Meal QR System (disabled by default until Admin turns it ON)
      const cfgRes = await db.query(
        "SELECT value_json FROM site_settings WHERE key = 'registration_form_config'"
      );
      let mealQrEnabled = false;
      if (cfgRes.rows[0]?.value_json) {
        try {
          const cfg = JSON.parse(cfgRes.rows[0].value_json);
          mealQrEnabled = cfg?.meal?.mealQrEnabled === true;
        } catch {
          mealQrEnabled = false;
        }
      }
      if (!mealQrEnabled) {
        return res.status(403).json({
          success: false,
          status: 'DISABLED',
          message: 'Meal QR system is currently turned OFF by the Conference Admin.',
        });
      }

      if (!rawPayload) {
        return res.status(400).json({ success: false, status: 'INVALID', message: 'No Meal QR payload received.' });
      }

      const raw = String(rawPayload).trim();
      let lookupKey = raw;
      if (raw.startsWith('ETIMS27|MEAL|')) {
        const parts = raw.split('|');
        lookupKey = parts[2] || raw;
      }

      const pRes = await db.query(
        `SELECT u.id as delegate_id, u.name, u.email,
                dp.full_name, dp.institution, dp.dietary_preference, dp.participant_code, dp.profile_json,
                r.id as registration_id, r.payment_status
         FROM users u
         LEFT JOIN delegate_profiles dp ON dp.delegate_id = u.id
         LEFT JOIN registrations_visible r ON r.delegate_id = u.id
         WHERE LOWER(u.id) = LOWER($1)
            OR LOWER(dp.participant_code) = LOWER($1)
            OR LOWER(r.id) = LOWER($1)
            OR LOWER(u.email) = LOWER($1)
         LIMIT 1`,
        [lookupKey]
      );

      const person = pRes.rows[0];
      if (!person) {
        return res.status(404).json({
          success: false,
          status: 'INVALID',
          message: `Participant "${lookupKey.slice(0, 32)}" not found.`,
        });
      }

      let profileJson: Record<string, any> = {};
      if (person.profile_json) {
        try {
          profileJson = JSON.parse(person.profile_json);
        } catch {
          profileJson = {};
        }
      }

      const participantName = person.full_name || person.name || 'Participant';
      const mealNeeded = profileJson.mealNeeded !== false;
      const mealPref = profileJson.mealPreference || person.dietary_preference || 'Vegetarian';

      if (!mealNeeded || ['none', 'no_meal', 'opt_out'].includes(String(mealPref).toLowerCase())) {
        return res.status(400).json({
          success: false,
          status: 'OPTED_OUT',
          message: `${participantName} opted OUT of conference meals during registration (no food allocated).`,
        });
      }

      // Check duplicate claim for this mealSlot
      const dupRes = await db.query(
        `SELECT scanned_at, scanned_by FROM meal_logs
         WHERE delegate_id = $1 AND LOWER(meal_slot) = LOWER($2) AND status = 'SERVED'
         LIMIT 1`,
        [person.delegate_id, slot]
      );

      const now = new Date().toISOString();
      if (dupRes.rows.length > 0) {
        return res.json({
          success: true,
          status: 'DUPLICATE',
          message: `${participantName} has already claimed ${slot} at ${new Date(dupRes.rows[0].scanned_at).toLocaleTimeString('en-IN')}.`,
          participant: {
            delegateId: person.delegate_id,
            participantCode: person.participant_code || person.registration_id || person.delegate_id,
            name: participantName,
            institution: person.institution || 'NSIT Bihta',
            mealPreference: mealPref,
            mealSlot: slot,
            paymentStatus: person.payment_status || 'REGISTERED',
            servedAt: dupRes.rows[0].scanned_at,
          },
        });
      }

      const logId = `meal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await db.query(
        `INSERT INTO meal_logs (id, delegate_id, participant_name, meal_slot, meal_preference, scanned_by, scanned_at, status, raw_payload)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'SERVED', $8)`,
        [logId, person.delegate_id, participantName, slot, mealPref, scannerName, now, raw]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'MEAL_QR_SERVED', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          scannerId,
          scannerName,
          req.user?.role || 'VOLUNTEER',
          `Served ${slot} (${mealPref}) to ${participantName} (${person.participant_code || person.delegate_id}).`,
          req.ip || '127.0.0.1',
        ]
      );

      res.json({
        success: true,
        status: 'SERVED',
        message: `${slot} confirmed for ${participantName} (${mealPref}).`,
        participant: {
          delegateId: person.delegate_id,
          participantCode: person.participant_code || person.registration_id || person.delegate_id,
          name: participantName,
          institution: person.institution || 'NSIT Bihta',
          mealPreference: mealPref,
          mealSlot: slot,
          paymentStatus: person.payment_status || 'REGISTERED',
          servedAt: now,
        },
      });
    } catch (error: any) {
      console.error('[CheckinController.scanMealQr Error]:', error);
      res.status(500).json({ success: false, status: 'INVALID', message: error.message || 'Meal scan error.' });
    }
  }

  /**
   * Get Meal QR pickup stats and recent logs
   */
  static async getMealStats(_req: AuthRequest, res: Response) {
    try {
      const [countsRes, logsRes] = await Promise.all([
        db.query(`
          SELECT meal_slot, meal_preference, COUNT(*)::int as served_count
          FROM meal_logs
          WHERE status = 'SERVED'
          GROUP BY meal_slot, meal_preference
          ORDER BY meal_slot ASC
        `),
        db.query(`SELECT * FROM meal_logs ORDER BY scanned_at DESC LIMIT 30`),
      ]);
      res.json({
        success: true,
        summary: countsRes.rows,
        recentLogs: logsRes.rows,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to load meal stats.' });
    }
  }
}
