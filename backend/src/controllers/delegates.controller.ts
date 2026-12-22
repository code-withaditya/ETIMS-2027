import { Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { sendMail } from '../services/mail.service';

function mapProfileRow(row: any) {
  if (!row) return null;
  let parsed: Record<string, any> = {};
  if (row.profile_json) {
    try {
      parsed = JSON.parse(row.profile_json);
    } catch {
      parsed = {};
    }
  }
  return {
    ...parsed,
    id: parsed.id || `PROF-${row.delegate_id}`,
    delegateId: row.delegate_id,
    participantCode: row.participant_code || parsed.participantCode || '',
    fullName: row.full_name || parsed.fullName,
    email: row.email || parsed.email,
    mobile: row.mobile || parsed.mobile,
    delegateType: row.delegate_type || parsed.delegateType || 'student',
    institution: row.institution || parsed.institution || '',
    city: row.city || parsed.city || '',
    state: row.state || parsed.state || '',
    country: row.country || parsed.country || 'India',
    feeCategoryCode: row.fee_category_code || parsed.feeCategoryCode || 'UG_STUDENT',
    mealPreference:
      parsed.mealPreference && String(parsed.mealPreference).toLowerCase() !== 'no_meal'
        ? parsed.mealPreference
        : row.dietary_preference && String(row.dietary_preference).toLowerCase() !== 'no_meal'
        ? row.dietary_preference
        : 'Vegetarian',
    photoUrl: parsed.photoUrl || '',
    mealNeeded:
      parsed.mealNeeded === false || String(parsed.mealPreference || row.dietary_preference || '').toLowerCase() === 'no_meal'
        ? false
        : true,
    accommodationNeeded: Boolean(parsed.accommodationNeeded),
    accommodationStatus: parsed.accommodationStatus || (parsed.accommodationNeeded ? 'PENDING' : undefined),
    accommodationAllotment: parsed.accommodationAllotment || undefined,
    accommodationNote: parsed.accommodationNote || undefined,
    customFields: parsed.customFields || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class DelegatesController {
  /**
   * Get current delegate profile
   */
  static async getMyProfile(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      const result = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [delegateId]);

      res.json({
        success: true,
        profile: mapProfileRow(result.rows[0]),
      });
    } catch (error: any) {
      console.error('[Get My Profile Error]', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
    }
  }

  /**
   * Upsert delegate profile in PostgreSQL
   */
  static async saveProfile(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      if (!delegateId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const body = req.body || {};
      const {
        fullName,
        email,
        mobile,
        delegateType,
        institution,
        department,
        designation,
        idCardNumber,
        yearOfStudy,
        address,
        city,
        state,
        country,
        pincode,
        gender,
        dietaryPreference,
        mealPreference,
        feeCategoryCode,
      } = body;

      if (!fullName || !delegateType || !institution) {
        return res.status(400).json({
          success: false,
          message: 'Full name, delegate type, and institution are required.',
        });
      }

      const now = new Date().toISOString();
      const resolvedDepartment =
        department || body.teacherDetails?.department || body.studentDetails?.programmeBranch || null;
      const resolvedDesignation =
        designation || body.teacherDetails?.designation || body.industryDetails?.designation || null;
      const resolvedIdCard =
        idCardNumber || body.studentDetails?.rollNumber || body.teacherDetails?.employeeId || null;
      const resolvedYear = yearOfStudy || body.studentDetails?.yearSemester || null;
      const resolvedDiet = dietaryPreference || mealPreference || 'Vegetarian';

      // Preserve existing admin accommodation allotment fields if user re-saves profile
      const existingRes = await db.query('SELECT profile_json FROM delegate_profiles WHERE delegate_id = $1', [delegateId]);
      let existingJson: Record<string, any> = {};
      if (existingRes.rows[0]?.profile_json) {
        try {
          existingJson = JSON.parse(existingRes.rows[0].profile_json);
        } catch {
          existingJson = {};
        }
      }

      const fullProfilePayload = {
        ...body,
        delegateId,
        fullName: fullName.trim(),
        email: (email || req.user?.email || '').trim().toLowerCase(),
        mobile: mobile || '',
        delegateType,
        institution: institution.trim(),
        city: city || '',
        state: state || '',
        country: country || 'India',
        mealNeeded: body.mealNeeded === false ? false : true,
        mealPreference: resolvedDiet,
        feeCategoryCode: feeCategoryCode || body.feeCategoryCode || 'UG_STUDENT',
        accommodationStatus: body.accommodationNeeded ? (existingJson.accommodationStatus || 'PENDING') : undefined,
        accommodationAllotment: existingJson.accommodationAllotment || undefined,
        accommodationNote: existingJson.accommodationNote || undefined,
        updatedAt: now,
      };

      await db.query(
        `INSERT INTO delegate_profiles (
          delegate_id, full_name, email, mobile, delegate_type, institution,
          department, designation, id_card_number, year_of_study, address,
          city, state, country, pincode, gender, dietary_preference,
          fee_category_code, profile_json, is_complete, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 1, $20, $21)
        ON CONFLICT(delegate_id) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          email = EXCLUDED.email,
          mobile = EXCLUDED.mobile,
          delegate_type = EXCLUDED.delegate_type,
          institution = EXCLUDED.institution,
          department = EXCLUDED.department,
          designation = EXCLUDED.designation,
          id_card_number = EXCLUDED.id_card_number,
          year_of_study = EXCLUDED.year_of_study,
          address = EXCLUDED.address,
          city = EXCLUDED.city,
          state = EXCLUDED.state,
          country = EXCLUDED.country,
          pincode = EXCLUDED.pincode,
          gender = EXCLUDED.gender,
          dietary_preference = EXCLUDED.dietary_preference,
          fee_category_code = EXCLUDED.fee_category_code,
          profile_json = EXCLUDED.profile_json,
          is_complete = 1,
          updated_at = EXCLUDED.updated_at`,
        [
          delegateId,
          fullProfilePayload.fullName,
          fullProfilePayload.email,
          fullProfilePayload.mobile,
          delegateType,
          fullProfilePayload.institution,
          resolvedDepartment,
          resolvedDesignation,
          resolvedIdCard,
          resolvedYear,
          address || null,
          city || null,
          state || null,
          country || 'India',
          pincode || null,
          gender || null,
          resolvedDiet,
          fullProfilePayload.feeCategoryCode,
          JSON.stringify(fullProfilePayload),
          body.createdAt || now,
          now,
        ]
      );

      await db.query('UPDATE users SET name = $1, updated_at = $2 WHERE id = $3', [
        fullProfilePayload.fullName,
        now,
        delegateId,
      ]);

      const savedRes = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [delegateId]);
      const mappedProfile = mapProfileRow(savedRes.rows[0]);

      // Send Registration Completed confirmation email (deduplicated per delegateId)
      if (mappedProfile?.email) {
        sendMail('registration_success', {
          to: mappedProfile.email,
          name: mappedProfile.fullName,
          delegateId: mappedProfile.participantCode || delegateId,
          email: mappedProfile.email,
          mobile: mappedProfile.mobile,
          category: mappedProfile.delegateType,
          institution: mappedProfile.institution,
          dedupeKey: `profile_completed:${delegateId}`,
        }).catch((mailErr) => {
          console.error('[Profile Registration Success Mail Error]:', mailErr);
        });
      }

      res.json({
        success: true,
        message: 'Profile saved successfully.',
        profile: mappedProfile,
      });
    } catch (error: any) {
      console.error('[Save Profile Error]', error);
      res.status(500).json({ success: false, message: 'Failed to save delegate profile.' });
    }
  }

  /**
   * List delegates (Staff Admin only)
   */
  static async listDelegates(req: AuthRequest, res: Response) {
    try {
      const { search, type, isComplete } = req.query;

      let query = `
        SELECT u.id, u.email, u.mobile, u.name, u.created_at,
               COALESCE(dp.delegate_type, 'student') as delegate_type,
               COALESCE(dp.institution, 'ETIMS Participant') as institution,
               dp.full_name, dp.department, dp.designation, dp.city, dp.state, dp.country,
               dp.fee_category_code, dp.is_complete, dp.participant_code, dp.dietary_preference, dp.profile_json,
               r.id as registration_id, r.payment_status, r.amount_paid, r.receipt_number,
               COALESCE(r.bank_ref_no, r.phonepe_txn_id) as transaction_id,
               r.qr_payload, r.is_checked_in, r.paid_at
        FROM users u
        LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
        LEFT JOIN LATERAL (
          SELECT * FROM registrations_visible rv
          WHERE rv.delegate_id = u.id
          ORDER BY
            CASE
              WHEN rv.payment_status IN ('VERIFIED','SUCCESS','PAID') THEN 0
              WHEN rv.payment_status = 'PENDING_VERIFICATION' THEN 1
              WHEN rv.payment_status = 'PENDING' THEN 2
              ELSE 3
            END ASC,
            rv.created_at DESC
          LIMIT 1
        ) r ON true
        WHERE UPPER(u.role) = 'DELEGATE'
          AND (u.is_hidden = false OR u.is_hidden IS NULL)
      `;

      const params: any[] = [];

      if (search) {
        params.push(`%${search}%`);
        const idx = params.length;
        query += ` AND (u.name ILIKE $${idx} OR u.email ILIKE $${idx} OR dp.institution ILIKE $${idx} OR dp.participant_code ILIKE $${idx})`;
      }

      if (type) {
        params.push(type);
        query += ` AND dp.delegate_type = $${params.length}`;
      }

      if (isComplete !== undefined) {
        params.push(isComplete === 'true' ? 1 : 0);
        query += ` AND dp.is_complete = $${params.length}`;
      }

      query += ' ORDER BY u.created_at DESC';

      const [result, papersRes] = await Promise.all([
        db.query(query, params),
        db.query(
          `SELECT id, delegate_id, title, track_id, track_name, status, screening_notes, file_name, created_at, updated_at
           FROM papers_visible
           ORDER BY created_at DESC`
        ),
      ]);

      const papersByDelegate = new Map<string, any[]>();
      for (const p of papersRes.rows) {
        const list = papersByDelegate.get(p.delegate_id) || [];
        list.push({
          id: p.id,
          title: p.title,
          trackId: p.track_id,
          trackName: p.track_name,
          status: p.status,
          screeningNotes: p.screening_notes || '',
          fileName: p.file_name || '',
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        });
        papersByDelegate.set(p.delegate_id, list);
      }

      const delegates = result.rows.map((row: any) => {
        const pStatus = String(row.payment_status || 'UNPAID').toUpperCase();
        const passIssued = ['VERIFIED', 'SUCCESS', 'PAID'].includes(pStatus);
        const delegatePapers = papersByDelegate.get(row.id) || [];
        return {
          ...mapProfileRow({
            ...row,
            delegate_id: row.id,
            full_name: row.full_name || row.name,
          }),
          id: row.id,
          participantCode: row.participant_code || '-',
          profileComplete: Boolean(row.is_complete),
          registrationId: row.registration_id || null,
          paymentStatus: pStatus,
          passIssued,
          transactionId: row.transaction_id || '',
          amountPaid: row.amount_paid ? Number(row.amount_paid) : 0,
          receiptNumber: row.receipt_number || '',
          qrPayload: row.qr_payload || '',
          isCheckedIn: Boolean(row.is_checked_in),
          paidAt: row.paid_at || null,
          paperCount: delegatePapers.length,
          papers: delegatePapers,
        };
      });

      res.json({
        success: true,
        count: delegates.length,
        delegates,
      });
    } catch (error: any) {
      console.error('[List Delegates Error]', error);
      res.status(500).json({ success: false, message: 'Failed to list delegates.' });
    }
  }

  /**
   * Export delegates as CSV (Staff Admin only)
   */
  static async exportCsv(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query(`
        SELECT u.id, u.name, u.email, u.mobile,
               dp.delegate_type, dp.institution, dp.department, dp.designation, dp.city, dp.state,
               r.payment_status, r.amount_paid, r.receipt_number, r.paid_at
        FROM users u
        LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
        LEFT JOIN registrations_visible r ON u.id = r.delegate_id AND r.payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE')
        WHERE UPPER(u.role) = 'DELEGATE'
          AND (u.is_hidden = false OR u.is_hidden IS NULL)
        ORDER BY u.created_at DESC
      `);

      const delegates = result.rows as any[];

      const headers = [
        'Delegate ID',
        'Name',
        'Email',
        'Mobile',
        'Category',
        'Institution',
        'Department',
        'Designation',
        'City',
        'State',
        'Payment Status',
        'Amount Paid (INR)',
        'Receipt Number',
        'Paid At',
      ];

      const rows = delegates.map((d) => [
        d.id,
        `"${(d.name || '').replace(/"/g, '""')}"`,
        d.email,
        d.mobile || '',
        d.delegate_type || 'Unspecified',
        `"${(d.institution || '').replace(/"/g, '""')}"`,
        `"${(d.department || '').replace(/"/g, '""')}"`,
        `"${(d.designation || '').replace(/"/g, '""')}"`,
        d.city || '',
        d.state || '',
        d.payment_status || 'UNPAID',
        d.amount_paid || 0,
        d.receipt_number || '',
        d.paid_at || '',
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="etims-2027-delegates-export.csv"');
      res.send(csvContent);
    } catch (error: any) {
      console.error('[Export CSV Error]', error);
      res.status(500).json({ success: false, message: 'Failed to export delegates CSV.' });
    }
  }

  /**
   * Get single delegate details (Staff Admin only)
   */
  static async getDelegateDetails(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const userRes = await db.query(
        'SELECT id, email, mobile, name, created_at FROM users WHERE id = $1',
        [id]
      );
      const user = userRes.rows[0] as any;
      if (!user) {
        return res.status(404).json({ success: false, message: 'Delegate not found.' });
      }

      const profileRes = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [id]);
      const papersRes = await db.query(
        'SELECT * FROM papers_visible WHERE delegate_id = $1 ORDER BY created_at DESC',
        [id]
      );
      const regRes = await db.query('SELECT * FROM registrations_visible WHERE delegate_id = $1', [id]);

      res.json({
        success: true,
        delegate: {
          ...user,
          profile: mapProfileRow(profileRes.rows[0]),
          papers: papersRes.rows,
          registration: regRes.rows[0] || null,
        },
      });
    } catch (error: any) {
      console.error('[Get Delegate Details Error]', error);
      res.status(500).json({ success: false, message: 'Failed to fetch delegate details.' });
    }
  }

  /**
   * List participants with accommodation requests / allotment status (Staff Admin only)
   */
  static async listAccommodationRequests(_req: AuthRequest, res: Response) {
    try {
      const result = await db.query(`
        SELECT u.id, u.email, u.mobile, u.name, u.created_at,
               COALESCE(dp.delegate_type, 'student') as delegate_type,
               COALESCE(dp.institution, 'NSIT Bihta') as institution,
               dp.full_name, dp.city, dp.state, dp.gender, dp.participant_code, dp.dietary_preference, dp.profile_json,
               r.id as registration_id, r.payment_status, r.amount_paid
        FROM users u
        LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
        LEFT JOIN registrations_visible r ON u.id = r.delegate_id AND r.payment_status NOT IN ('REJECTED','CANCELLED','DUPLICATE')
        WHERE UPPER(u.role) = 'DELEGATE'
          AND (u.is_hidden = false OR u.is_hidden IS NULL)
        ORDER BY u.created_at DESC
      `);

      const participants = result.rows.map((row: any) => {
        const mapped = mapProfileRow({
          ...row,
          delegate_id: row.id,
          full_name: row.full_name || row.name,
        });
        return {
          ...mapped,
          id: row.id,
          registrationId: row.registration_id || null,
          paymentStatus: row.payment_status || 'UNPAID',
          amountPaid: row.amount_paid ? Number(row.amount_paid) : 0,
        };
      });

      res.json({
        success: true,
        participants,
      });
    } catch (error: any) {
      console.error('[List Accommodation Requests Error]', error);
      res.status(500).json({ success: false, message: 'Failed to fetch accommodation requests.' });
    }
  }

  /**
   * Approve & allot room/ward or mark Not Allotted, then email participant
   */
  static async decideAccommodation(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, hostelBlock, roomNumber, fromDate, toDate, note } = req.body || {};

      if (!id) {
        return res.status(400).json({ success: false, message: 'Participant ID is required.' });
      }
      if (!['APPROVED', 'NOT_ALLOTTED'].includes(String(status || '').toUpperCase())) {
        return res.status(400).json({ success: false, message: 'Status must be APPROVED or NOT_ALLOTTED.' });
      }

      const normStatus = String(status).toUpperCase() as 'APPROVED' | 'NOT_ALLOTTED';
      if (normStatus === 'APPROVED' && (!String(hostelBlock || '').trim() || !String(roomNumber || '').trim())) {
        return res.status(400).json({ success: false, message: 'Hostel / Ward Name and Room Number are required to approve.' });
      }

      const userRes = await db.query(
        'SELECT id, email, mobile, name FROM users WHERE id = $1',
        [id]
      );
      const user = userRes.rows[0];
      if (!user) {
        return res.status(404).json({ success: false, message: 'Participant not found.' });
      }

      const profileRes = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [id]);
      const existingRow = profileRes.rows[0];
      let parsed: Record<string, any> = {};
      if (existingRow?.profile_json) {
        try {
          parsed = JSON.parse(existingRow.profile_json);
        } catch {
          parsed = {};
        }
      }

      const now = new Date().toISOString();
      const adminName = req.user?.name || req.user?.email || 'Admin Desk';
      const participantName = existingRow?.full_name || parsed.fullName || user.name || 'Participant';
      const participantEmail = existingRow?.email || parsed.email || user.email;

      const updatedPayload: Record<string, any> = {
        ...parsed,
        delegateId: id,
        fullName: participantName,
        email: participantEmail,
        mobile: existingRow?.mobile || parsed.mobile || user.mobile || '',
        delegateType: existingRow?.delegate_type || parsed.delegateType || 'student',
        institution: existingRow?.institution || parsed.institution || 'NSIT Bihta',
        accommodationNeeded: parsed.accommodationNeeded ?? true,
        accommodationStatus: normStatus,
        updatedAt: now,
      };

      if (normStatus === 'APPROVED') {
        updatedPayload.accommodationAllotment = {
          hostelBlock: String(hostelBlock).trim(),
          roomNumber: String(roomNumber).trim(),
          fromDate: String(fromDate || parsed.arrivalDate || '2027-07-22').trim(),
          toDate: String(toDate || parsed.departureDate || '2027-07-24').trim(),
          note: note ? String(note).trim() : '',
          approvedBy: adminName,
          approvedAt: now,
        };
        updatedPayload.accommodationNote = note ? String(note).trim() : '';
      } else {
        updatedPayload.accommodationAllotment = undefined;
        updatedPayload.accommodationNote =
          (note && String(note).trim()) ||
          'You have not been allotted hostel accommodation for this event.';
      }

      if (existingRow) {
        await db.query(
          `UPDATE delegate_profiles SET profile_json = $1, updated_at = $2 WHERE delegate_id = $3`,
          [JSON.stringify(updatedPayload), now, id]
        );
      } else {
        await db.query(
          `INSERT INTO delegate_profiles (
            delegate_id, full_name, email, mobile, delegate_type, institution,
            dietary_preference, fee_category_code, profile_json, is_complete, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, 'Vegetarian', 'UG_STUDENT', $7, 0, $8, $9)`,
          [
            id,
            participantName,
            participantEmail,
            user.mobile || '',
            updatedPayload.delegateType,
            updatedPayload.institution,
            JSON.stringify(updatedPayload),
            now,
            now,
          ]
        );
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'admin',
          adminName,
          req.user?.role || 'SUPER_ADMIN',
          normStatus === 'APPROVED' ? 'ACCOMMODATION_APPROVED' : 'ACCOMMODATION_NOT_ALLOTTED',
          normStatus === 'APPROVED'
            ? `Allotted ${updatedPayload.accommodationAllotment.hostelBlock} / Room ${updatedPayload.accommodationAllotment.roomNumber} (${updatedPayload.accommodationAllotment.fromDate} to ${updatedPayload.accommodationAllotment.toDate}) to ${participantName}`
            : `Marked hostel accommodation NOT_ALLOTTED for ${participantName}: ${updatedPayload.accommodationNote}`,
          req.ip || '127.0.0.1',
        ]
      );

      let mailResult: { success: boolean; error?: string } = { success: false, error: 'No participant email on record.' };
      if (participantEmail) {
        try {
          const sent = await sendMail(
            normStatus === 'APPROVED' ? 'accommodation_approved' : 'accommodation_not_allotted',
            {
              to: participantEmail,
              name: participantName,
              delegateId: id,
              hostelBlock: updatedPayload.accommodationAllotment?.hostelBlock,
              roomNumber: updatedPayload.accommodationAllotment?.roomNumber,
              fromDate: updatedPayload.accommodationAllotment?.fromDate,
              toDate: updatedPayload.accommodationAllotment?.toDate,
              note: updatedPayload.accommodationNote,
            }
          );
          mailResult = { success: sent.success, error: sent.error };
        } catch (mailErr: any) {
          mailResult = { success: false, error: mailErr?.message || 'Mail dispatch error' };
        }
      }

      const refreshed = await db.query('SELECT * FROM delegate_profiles WHERE delegate_id = $1', [id]);
      res.json({
        success: true,
        message:
          normStatus === 'APPROVED'
            ? 'Accommodation allotted and notification triggered.'
            : 'Marked as Not Allotted and notification triggered.',
        profile: mapProfileRow(refreshed.rows[0]),
        mailResult,
      });
    } catch (error: any) {
      console.error('[Decide Accommodation Error]', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to save accommodation decision.' });
    }
  }

  /**
   * SUPER_ADMIN ONLY: Permanently delete a participant account + cascaded records after typed phrase verification
   */
  static async deleteDelegate(req: AuthRequest, res: Response) {
    const targetId = String(req.params.id || '').trim();
    const confirmPhrase = String(req.body?.confirmPhrase || req.query?.confirmPhrase || '').trim();

    if (!targetId) {
      return res.status(400).json({ success: false, message: 'Participant ID is required.' });
    }

    const client = await db.connect();
    try {
      await client.query('BEGIN');
      const userRes = await client.query(
        `SELECT u.id, u.email, u.name, u.role, dp.participant_code
         FROM users u
         LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
         WHERE u.id = $1`,
        [targetId]
      );
      const target = userRes.rows[0];
      if (!target) {
        await client.query('ROLLBACK');
        return res.status(404).json({ success: false, message: 'Participant record not found.' });
      }
      if (String(target.role).toUpperCase() !== 'DELEGATE') {
        await client.query('ROLLBACK');
        return res.status(403).json({ success: false, message: 'Only participant accounts can be deleted from this console.' });
      }

      const expectedPhrase = `DELETE ${String(target.email || '').trim()}`.toUpperCase();
      if (!confirmPhrase || confirmPhrase.toUpperCase() !== expectedPhrase) {
        await client.query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: `Security verification failed. You must type exactly: DELETE ${target.email}`,
        });
      }

      // Clean non-cascaded child references safely before deleting user
      await client.query('UPDATE delegate_inquiries SET delegate_id = NULL WHERE delegate_id = $1', [targetId]);
      await client.query('DELETE FROM meal_logs WHERE delegate_id = $1', [targetId]);
      if (target.email) {
        await client.query('DELETE FROM issued_certificates WHERE LOWER(recipient_email) = LOWER($1)', [target.email]);
      }

      await client.query(`DELETE FROM users WHERE id = $1 AND UPPER(role) = 'DELEGATE'`, [targetId]);

      const now = new Date().toISOString();
      await client.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'DELETE_PARTICIPANT_PERMANENT', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'SUPER_ADMIN',
          req.user?.name || 'Super Admin',
          req.user?.role || 'SUPER_ADMIN',
          `Permanently deleted participant ${target.name} (${target.email}, Code: ${target.participant_code || 'N/A'}, ID: ${targetId}) and associated records.`,
          req.ip || '127.0.0.1',
        ]
      );

      await client.query('COMMIT');
      res.json({
        success: true,
        message: `Participant ${target.name} (${target.email}) permanently deleted from database.`,
        deletedId: targetId,
      });
    } catch (error: any) {
      await client.query('ROLLBACK').catch(() => {});
      console.error('[Delete Participant Error]', error);
      res.status(500).json({ success: false, message: error?.message || 'Failed to delete participant.' });
    } finally {
      client.release();
    }
  }
}
