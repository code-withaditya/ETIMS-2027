import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

export async function seedPostgresDatabase(pool: Pool) {
  const client = await pool.connect();
  try {
    // Check if staff accounts exist
    const staffCheck = await client.query('SELECT COUNT(*) FROM users WHERE role != $1', ['delegate']);
    if (parseInt(staffCheck.rows[0].count, 10) > 0) {
      console.log('[DB] PostgreSQL database already seeded.');
      return;
    }

    console.log('[DB] Seeding PostgreSQL database with default records...');

    const saltRounds = 10;
    const now = new Date().toISOString();

    // 1. Staff Accounts
    const staffAccounts = [
      { id: 'staff-1', email: 'admin@nsiterp.in', name: 'Super Admin', role: 'Super Admin', pass: 'Admin@2027!' },
      { id: 'staff-2', email: 'chair@nsiterp.in', name: 'Dr. Ramesh Kumar', role: 'Conference Chair', pass: 'Chair@2027!' },
      { id: 'staff-3', email: 'coord@nsiterp.in', name: 'Dr. Atif Hussain', role: 'Programme Coordinator', pass: 'Coord@2027!' },
      { id: 'staff-4', email: 'regdesk@nsiterp.in', name: 'Registration Desk Staff', role: 'Registration Desk', pass: 'Regdesk@2027!' },
      { id: 'staff-5', email: 'reviewer@nsiterp.in', name: 'Prof. Alok Verma', role: 'Reviewer', pass: 'Review@2027!' },
      { id: 'staff-6', email: 'volunteer@nsiterp.in', name: 'Student Volunteer', role: 'Volunteer', pass: 'Volunt@2027!' },
    ];

    for (const staff of staffAccounts) {
      const hash = await bcrypt.hash(staff.pass, saltRounds);
      await client.query(
        `INSERT INTO users (id, email, password_hash, role, name, is_verified, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 1, $6, $7)
         ON CONFLICT (email) DO NOTHING`,
        [staff.id, staff.email, hash, staff.role, staff.name, now, now]
      );
    }

    // 2. Pre-seeded Delegate
    const delegatePass = await bcrypt.hash('Etims@2027', saltRounds);
    await client.query(
      `INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 1, $7, $8)
       ON CONFLICT (email) DO NOTHING`,
      ['del-001', 'demo.delegate@nsiterp.in', '+919876543210', delegatePass, 'delegate', 'Dr. Priya Sharma', now, now]
    );

    await client.query(
      `INSERT INTO delegate_profiles (delegate_id, full_name, email, mobile, delegate_type, institution, department, designation, city, state, pincode, gender, dietary_preference, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       ON CONFLICT (delegate_id) DO NOTHING`,
      ['del-001', 'Dr. Priya Sharma', 'demo.delegate@nsiterp.in', '+919876543210', 'FACULTY', 'IIT Patna', 'Computer Science', 'Associate Professor', 'Patna', 'Bihar', '801106', 'Female', 'Vegetarian', now, now]
    );

    // 3. Announcements
    const announcements = [
      { id: 'ann-1', title: 'Call for Papers Open', content: 'Submissions for ETIMS 2027 are now open across 8 technical tracks.', category: 'General', date: '2027-01-15', is_ticker: 1 },
      { id: 'ann-2', title: 'Abstract Deadline Extended', content: 'The abstract submission deadline has been extended to 15 March 2027.', category: 'Important', date: '2027-02-10', is_ticker: 1 },
      { id: 'ann-3', title: 'Early Bird Registration', content: 'Avail early bird registration fee discount before 20 June 2027.', category: 'Registration', date: '2027-03-01', is_ticker: 1 },
    ];

    for (const ann of announcements) {
      await client.query(
        `INSERT INTO announcements (id, title, content, category, date, is_ticker, is_emergency, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, 0, $7)
         ON CONFLICT (id) DO NOTHING`,
        [ann.id, ann.title, ann.content, ann.category, ann.date, ann.is_ticker, now]
      );
    }

    // 4. Milestones
    const milestones = [
      { id: 'm-1', title: 'Call for Papers Opens', date: 'January 2027', date_formatted: 'Jan 2027', iso_date: '2027-01-15', type: 'CONFIRMED', desc: 'Official announcement and portal launch', order: 1 },
      { id: 'm-2', title: 'Abstract Submission Deadline', date: '15 March 2027', date_formatted: '15 Mar 2027', iso_date: '2027-03-15', type: 'TENTATIVE', desc: 'Last date for abstract submission (250-300 words)', order: 2 },
      { id: 'm-3', title: 'Notification of Acceptance', date: '30 April 2027', date_formatted: '30 Apr 2027', iso_date: '2027-04-30', type: 'TENTATIVE', desc: 'Peer review results communicated to authors', order: 3 },
      { id: 'm-4', title: 'Full Paper Submission', date: '31 May 2027', date_formatted: '31 May 2027', iso_date: '2027-05-31', type: 'TENTATIVE', desc: 'Camera-ready full manuscript submission', order: 4 },
      { id: 'm-5', title: 'Conference Dates', date: '23–24 July 2027', date_formatted: '23-24 Jul 2027', iso_date: '2027-07-23', type: 'CONFIRMED', desc: 'Physical conference at NSIT Bihta, Patna', order: 5, conf: 1 },
    ];

    for (const m of milestones) {
      await client.query(
        `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [m.id, m.title, m.date, m.date_formatted, m.iso_date, m.type, m.desc, m.conf || 0, m.order]
      );
    }

    // 5. Fee Structures
    const fees = [
      { id: 'fee-1', category: 'Faculty / Academicians', code: 'FACULTY', early: 2500, regular: 3000, desc: 'For university and college faculty members', order: 1 },
      { id: 'fee-2', category: 'Industry Professionals', code: 'INDUSTRY', early: 3500, regular: 4000, desc: 'For R&D engineers and industry practitioners', order: 2 },
      { id: 'fee-3', category: 'Research Scholars / PG Students', code: 'SCHOLAR', early: 1500, regular: 2000, desc: 'For Ph.D., M.Tech., and P.G. research scholars', order: 3 },
      { id: 'fee-4', category: 'UG Students', code: 'UG_STUDENT', early: 800, regular: 1000, desc: 'For undergraduate engineering and science students', order: 4 },
      { id: 'fee-5', category: 'Non-presenting Co-author / Attendee', code: 'ATTENDEE', early: 500, regular: 500, desc: 'For listeners and co-authors attending without paper presentation', order: 5 },
    ];

    for (const f of fees) {
      await client.query(
        `INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (code) DO NOTHING`,
        [f.id, f.category, f.code, f.early, f.regular, f.desc, f.order]
      );
    }

    console.log('[DB] PostgreSQL seeding completed successfully.');
  } catch (error) {
    console.error('[DB] Error seeding PostgreSQL database:', error);
  } finally {
    client.release();
  }
}
