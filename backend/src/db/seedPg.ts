import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { ENV } from '../config/env';

async function seedCmsEntities(client: any) {
  const now = new Date().toISOString();

  // 1. Seed default site_settings keys if absent
  const defaultSettings: Record<string, any> = {
    registration_controls: {
      isOpen: true,
      maxLimit: 500,
      closedMsg: 'Registrations for ETIMS 2027 have been temporarily suspended by the Admin.',
    },
    bank_upi_settings: {
      gatewayMode: 'bank_transfer',
      bankName: 'State Bank of India (NSIT Bihta Conference A/C)',
      bankAccNo: '39820100012345',
      bankIfsc: 'SBIN0015123',
      upiId: 'nsit.etims2027@sbi',
      qrCodeUrl: '',
    },
    volunteer_controls: {
      isOpen: true,
      maxLimit: 100,
      closedMsg: 'Student volunteer registrations have been temporarily closed by the Admin.',
      limitMsg: 'Maximum volunteer registration capacity has been reached.',
    },
    landing_notice: {
      isEnabled: true,
      contentType: 'text',
      title: 'Official Conference Notification & Guidelines',
      bodyText:
        'All registered delegates and authors are requested to complete their full paper camera-ready submissions by 20 June 2027. Physical reporting at NSIT Bihta campus is mandatory for presentation sessions.',
      updatedAt: now,
    },
    notice_history: [],
    certificate_categories: [
      { code: 'Best Paper', title: 'Best Paper Certificate', description: 'Awarded for outstanding technical quality, methodology, and scientific rigor.', isReleased: false, updatedAt: now },
      { code: 'Best Student Paper', title: 'Best Student Paper Certificate', description: 'Conferred to exceptional original research authored and presented by students.', isReleased: false, updatedAt: now },
      { code: 'Best Poster', title: 'Best Poster Certificate', description: 'Awarded for clarity, visual communication, and depth of technical discussion.', isReleased: false, updatedAt: now },
      { code: 'Participant', title: 'Participant Certificate', description: 'Awarded to registered conference participants, presenters, and physical attendees.', isReleased: false, updatedAt: now },
      { code: 'Volunteer Certificate', title: 'Volunteer Certificate', description: 'Awarded to approved NSIT Student Volunteers for dedicated conference service.', isReleased: false, updatedAt: now },
    ],
    award_assignments: {},
    ai_settings: { aiPaperReviewEnabled: true },
  };

  for (const [key, val] of Object.entries(defaultSettings)) {
    await client.query(
      `INSERT INTO site_settings (key, value_json, updated_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify(val), now]
    );
  }

  // 2. Seed default sponsors if empty
  const spCount = await client.query('SELECT COUNT(*) FROM sponsors');
  if (parseInt(spCount.rows[0].count, 10) === 0) {
    const defaultSponsors = [
      { id: 'sp-1', name: 'Netaji Subhas Institute of Technology (NSIT)', tier: 'Host & Principal Organizer', logoUrl: '/college-logo.png', websiteUrl: 'https://nsit.ac.in', order: 1 },
      { id: 'sp-2', name: 'Bihar Engineering University (BEU)', tier: 'Affiliating University', logoUrl: '', websiteUrl: 'https://beu-bih.ac.in', order: 2 },
      { id: 'sp-3', name: 'SBTE & AKU Partners', tier: 'Academic Collaborator', logoUrl: '', websiteUrl: '', order: 3 },
      { id: 'sp-4', name: 'Industry Research & R&D Cell', tier: 'Sponsorship Slot', logoUrl: '', websiteUrl: '', order: 4 },
      { id: 'sp-5', name: 'IEEE Bihar Subsection', tier: 'Title Sponsor', logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://ieee.org', order: 5 },
      { id: 'sp-6', name: 'Springer Nature', tier: 'Gold Sponsor', logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://springer.com', order: 6 },
      { id: 'sp-7', name: 'Elsevier Publications', tier: 'Gold Sponsor', logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://elsevier.com', order: 7 },
      { id: 'sp-8', name: 'TechCorp India', tier: 'Silver Sponsor', logoUrl: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://example.com', order: 8 },
    ];
    for (const sp of defaultSponsors) {
      await client.query(
        `INSERT INTO sponsors (id, name, tier, logo_url, website_url, display_order, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 1, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [sp.id, sp.name, sp.tier, sp.logoUrl, sp.websiteUrl, sp.order, now, now]
      );
    }
  }

  // 3. Seed default volunteers if empty
  const volCount = await client.query('SELECT COUNT(*) FROM volunteers');
  if (parseInt(volCount.rows[0].count, 10) === 0) {
    const defaultVols = [
      {
        id: 'VOL-101',
        fullName: 'Anushka Pathak',
        email: '251043@nsiterp.in',
        mobile: '+91 9876543210',
        rollNumber: '251043',
        course: 'B.Tech',
        branch: 'Computer Science and Engineering',
        session: '2025–2029',
        section: 'A',
        status: 'approved',
        permissions: ['Registration & Helpdesk', 'Hall & Session Management', 'Check-In & Badge Desk'],
        password: 'anushka251043',
      },
      {
        id: 'VOL-102',
        fullName: 'Aditya Raj',
        email: '251050@nsiterp.in',
        mobile: '+91 9123456789',
        rollNumber: '251050',
        course: 'B.Tech',
        branch: 'Computer Science and Engineering',
        session: '2025–2029',
        section: 'A',
        status: 'approved',
        permissions: ['AV & IT Support', 'Photography & Outreach', 'Check-In & Badge Desk'],
        password: 'aditya251050',
      },
    ];
    for (const v of defaultVols) {
      await client.query(
        `INSERT INTO volunteers (id, full_name, email, mobile, roll_number, photo_url, course, branch, session, section, status, assigned_permissions_json, password, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, '', $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (email) DO NOTHING`,
        [v.id, v.fullName, v.email, v.mobile, v.rollNumber, v.course, v.branch, v.session, v.section, v.status, JSON.stringify(v.permissions), v.password, now, now]
      );
    }
  }
}

export async function seedPostgresDatabase(pool: Pool) {
  const client = await pool.connect();
  try {
    await seedCmsEntities(client);

    // Bootstrap the first admin from env vars (never hardcode credentials).
    // In production this is the ONLY admin seed; no fake staff/delegates/papers are inserted.
    const now = new Date().toISOString();

    if (ENV.ADMIN_EMAIL && ENV.ADMIN_PASSWORD) {
      const adminHash = await bcrypt.hash(ENV.ADMIN_PASSWORD, 10);
      await client.query(
        `INSERT INTO users (id, email, password_hash, role, name, is_verified, must_change_password, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 1, 1, $6, $7)
         ON CONFLICT (email) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           must_change_password = 1,
           updated_at = EXCLUDED.updated_at`,
        [`staff-${Date.now()}`, ENV.ADMIN_EMAIL.toLowerCase(), adminHash, 'SUPER_ADMIN', ENV.ADMIN_EMAIL, now, now],
      );
      console.log('[DB] Bootstrapped admin user from ADMIN_EMAIL environment variable.');
    }

    // Development-only demo data (never in production).
    if (ENV.NODE_ENV !== 'production') {
      console.log('[DB] Seeding development-only demo records...');

      const saltRounds = 10;
      const staffAccounts = [
        { id: 'staff-1', email: 'admin@nsiterp.in', name: 'Super Admin', role: 'SUPER_ADMIN', pass: 'Admin@2027!' },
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
          [staff.id, staff.email, hash, staff.role, staff.name, now, now],
        );
      }

      const delegatePass = await bcrypt.hash('Etims@2027', saltRounds);
      await client.query(
        `INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'DELEGATE', $6, 1, $7, $8)
         ON CONFLICT (email) DO NOTHING`,
        ['del-001', 'demo.delegate@nsiterp.in', '9876543210', delegatePass, 'Dr. Priya Sharma', now, now],
      );

      await client.query(
        `INSERT INTO delegate_profiles (delegate_id, full_name, email, mobile, delegate_type, institution, department, designation, city, state, country, pincode, gender, dietary_preference, fee_category_code, is_complete, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'India', $11, $12, $13, 'FACULTY', 1, $14, $15)
         ON CONFLICT (delegate_id) DO NOTHING`,
        ['del-001', 'Dr. Priya Sharma', 'demo.delegate@nsiterp.in', '9876543210', 'teacher', 'IIT Patna', 'Computer Science', 'Associate Professor', 'Patna', 'Bihar', '801106', 'female', 'veg', now, now],
      );
    }

    const announcements = [
      { id: 'ann-1', title: 'Call for Papers Open', content: 'Submissions for ETIMS 2027 are now open across 8 technical tracks.', category: 'General', date: '2027-01-15', is_ticker: 1 },
      { id: 'ann-2', title: 'Abstract Word Limit: 250–300 words', content: 'Please ensure manuscript abstracts follow the 250–300 word brochure specification.', category: 'Important', date: '2027-02-10', is_ticker: 1 },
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

    const milestones = [
      { id: 'call-for-papers', title: 'Call for Papers', date: 'January 2027', date_formatted: 'January 2027', iso_date: '2027-01-15T00:00:00+05:30', type: 'PROVISIONAL', desc: 'Official release of call for research submissions across all 8 technical tracks.', order: 1, conf: 0 },
      { id: 'full-paper', title: 'Full Paper Submission Deadline', date: '30 March 2027', date_formatted: '30 March 2027', iso_date: '2027-03-30T23:59:59+05:30', type: 'PROVISIONAL', desc: 'Full-length paper submission', order: 2, conf: 0 },
      { id: 'acceptance', title: 'Acceptance Notification', date: '31 May 2027', date_formatted: '31 May 2027', iso_date: '2027-05-31T23:59:59+05:30', type: 'PROVISIONAL', desc: 'Communication of screening and peer review results to corresponding authors.', order: 3, conf: 0 },
      { id: 'camera-ready', title: 'Camera-Ready Submission', date: '20 June 2027', date_formatted: '20 June 2027', iso_date: '2027-06-20T23:59:59+05:30', type: 'PROVISIONAL', desc: 'Final revised paper submission incorporating reviewer recommendations.', order: 4, conf: 0 },
      { id: 'early-reg', title: 'Early Registration Deadline', date: '20 June 2027', date_formatted: '20 June 2027', iso_date: '2027-06-20T23:59:59+05:30', type: 'PROVISIONAL', desc: 'Concessional early-bird fee deadline for all delegate categories.', order: 5, conf: 0 },
      { id: 'final-reg', title: 'Final Registration Deadline', date: '10 July 2027', date_formatted: '10 July 2027', iso_date: '2027-07-10T23:59:59+05:30', type: 'PROVISIONAL', desc: 'Final deadline for authors and attendees to complete registration.', order: 6, conf: 0 },
      { id: 'conference', title: 'Conference Dates', date: '23–24 July 2027', date_formatted: '23–24 July 2027', iso_date: '2027-07-23T09:00:00+05:30', type: 'TENTATIVE', desc: 'Inaugural ceremony, keynote addresses, parallel technical sessions, and awards at NSIT Bihta.', order: 7, conf: 1 },
    ];

    for (const m of milestones) {
      await client.query(
        `INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order, is_hidden)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false)
         ON CONFLICT (id) DO UPDATE SET
           title = EXCLUDED.title,
           date = EXCLUDED.date,
           date_formatted = EXCLUDED.date_formatted,
           iso_date = EXCLUDED.iso_date,
           type = EXCLUDED.type,
           description = EXCLUDED.description,
           is_conference = EXCLUDED.is_conference,
           sort_order = EXCLUDED.sort_order,
           is_hidden = false`,
        [m.id, m.title, m.date, m.date_formatted, m.iso_date, m.type, m.desc, m.conf || 0, m.order]
      );
    }

    const fees = [
      { id: 'fee-1', category: 'Faculty / Academicians', code: 'FACULTY', early: 2500, regular: 3000, desc: 'For university and college faculty members', order: 1 },
      { id: 'fee-2', category: 'Industry Professionals', code: 'INDUSTRY', early: 3500, regular: 4000, desc: 'For R&D engineers and industry practitioners', order: 2 },
      { id: 'fee-3', category: 'Research Scholars / PG Students', code: 'SCHOLAR_PG', early: 1500, regular: 2000, desc: 'For Ph.D., M.Tech., and P.G. research scholars', order: 3 },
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
