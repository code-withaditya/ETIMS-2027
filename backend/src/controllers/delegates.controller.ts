import { Response } from 'express';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';

export class DelegatesController {
  /**
   * Get current delegate profile
   */
  static getMyProfile(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    const profile = db.prepare('SELECT * FROM delegate_profiles WHERE delegate_id = ?').get(delegateId);

    res.json({
      success: true,
      profile: profile || null
    });
  }

  /**
   * Upsert delegate profile
   */
  static saveProfile(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    if (!delegateId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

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
      pincode,
      gender,
      dietaryPreference
    } = req.body;

    if (!fullName || !delegateType || !institution) {
      return res.status(400).json({ success: false, message: 'Full name, delegate type, and institution are required.' });
    }

    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO delegate_profiles (
        delegate_id, full_name, email, mobile, delegate_type, institution,
        department, designation, id_card_number, year_of_study, address,
        city, state, pincode, gender, dietary_preference, is_complete, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      ON CONFLICT(delegate_id) DO UPDATE SET
        full_name = excluded.full_name,
        email = excluded.email,
        mobile = excluded.mobile,
        delegate_type = excluded.delegate_type,
        institution = excluded.institution,
        department = excluded.department,
        designation = excluded.designation,
        id_card_number = excluded.id_card_number,
        year_of_study = excluded.year_of_study,
        address = excluded.address,
        city = excluded.city,
        state = excluded.state,
        pincode = excluded.pincode,
        gender = excluded.gender,
        dietary_preference = excluded.dietary_preference,
        updated_at = excluded.updated_at
    `).run(
      delegateId,
      fullName.trim(),
      email || req.user?.email || '',
      mobile || '',
      delegateType,
      institution.trim(),
      department || null,
      designation || null,
      idCardNumber || null,
      yearOfStudy || null,
      address || null,
      city || null,
      state || null,
      pincode || null,
      gender || null,
      dietaryPreference || null,
      now,
      now
    );

    // Update name in users table if needed
    db.prepare('UPDATE users SET name = ?, updated_at = ? WHERE id = ?').run(fullName.trim(), now, delegateId);

    const saved = db.prepare('SELECT * FROM delegate_profiles WHERE delegate_id = ?').get(delegateId);

    res.json({
      success: true,
      message: 'Profile saved successfully.',
      profile: saved
    });
  }

  /**
   * List delegates (Staff Admin only)
   */
  static listDelegates(req: AuthRequest, res: Response) {
    const { search, type, isComplete } = req.query;

    let query = `
      SELECT u.id, u.email, u.mobile, u.name, u.created_at,
             dp.delegate_type, dp.institution, dp.department, dp.designation, dp.is_complete,
             r.id as registration_id, r.payment_status, r.amount_paid
      FROM users u
      LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
      LEFT JOIN registrations r ON u.id = r.delegate_id
      WHERE u.role = 'DELEGATE'
    `;

    const params: any[] = [];

    if (search) {
      query += ` AND (u.name LIKE ? OR u.email LIKE ? OR dp.institution LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (type) {
      query += ` AND dp.delegate_type = ?`;
      params.push(type);
    }

    if (isComplete !== undefined) {
      query += ` AND dp.is_complete = ?`;
      params.push(isComplete === 'true' ? 1 : 0);
    }

    query += ` ORDER BY u.created_at DESC`;

    const delegates = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: delegates.length,
      delegates
    });
  }

  /**
   * Export delegates as CSV (Staff Admin only)
   */
  static exportCsv(_req: AuthRequest, res: Response) {
    const delegates = db.prepare(`
      SELECT u.id, u.name, u.email, u.mobile,
             dp.delegate_type, dp.institution, dp.department, dp.designation, dp.city, dp.state,
             r.payment_status, r.amount_paid, r.receipt_number, r.paid_at
      FROM users u
      LEFT JOIN delegate_profiles dp ON u.id = dp.delegate_id
      LEFT JOIN registrations r ON u.id = r.delegate_id
      WHERE u.role = 'DELEGATE'
      ORDER BY u.created_at DESC
    `).all() as any[];

    const headers = [
      'Delegate ID', 'Name', 'Email', 'Mobile',
      'Category', 'Institution', 'Department', 'Designation', 'City', 'State',
      'Payment Status', 'Amount Paid (INR)', 'Receipt Number', 'Paid At'
    ];

    const rows = delegates.map(d => [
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
      d.paid_at || ''
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="etims-2027-delegates-export.csv"');
    res.send(csvContent);
  }

  /**
   * Get single delegate details (Staff Admin only)
   */
  static getDelegateDetails(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const user = db.prepare('SELECT id, email, mobile, name, created_at FROM users WHERE id = ?').get(id) as any;
    if (!user) {
      return res.status(404).json({ success: false, message: 'Delegate not found.' });
    }

    const profile = db.prepare('SELECT * FROM delegate_profiles WHERE delegate_id = ?').get(id);
    const papers = db.prepare('SELECT * FROM papers WHERE delegate_id = ? ORDER BY created_at DESC').all(id);
    const registration = db.prepare('SELECT * FROM registrations WHERE delegate_id = ?').get(id);

    res.json({
      success: true,
      delegate: {
        ...user,
        profile,
        papers,
        registration
      }
    });
  }
}
