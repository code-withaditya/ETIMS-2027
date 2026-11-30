import { Db } from 'mongodb';
import bcrypt from 'bcryptjs';

export async function seedMongoDatabase(db: Db): Promise<void> {
  console.log('[Seed] Checking MongoDB Atlas data seed...');

  // 1. Users collection
  const usersColl = db.collection('users');
  const adminCount = await usersColl.countDocuments({ role: 'admin' });
  if (adminCount === 0) {
    console.log('[Seed] Seeding default admin users...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await usersColl.insertMany([
      {
        id: 'usr_admin_1',
        email: 'admin@etims2027.org',
        mobile: '9876543210',
        password_hash: hashedPassword,
        role: 'super_admin',
        name: 'Dr. Ramesh Kumar (Super Admin)',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_rev_1',
        email: 'reviewer@etims2027.org',
        mobile: '9876543211',
        password_hash: hashedPassword,
        role: 'reviewer',
        name: 'Prof. Anjali Sharma',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_desk_1',
        email: 'desk@etims2027.org',
        mobile: '9876543212',
        password_hash: hashedPassword,
        role: 'desk_admin',
        name: 'Vikram Singh (Registration Desk)',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_treasurer_1',
        email: 'treasurer@etims2027.org',
        mobile: '9876543213',
        password_hash: hashedPassword,
        role: 'treasurer',
        name: 'Dr. S. K. Verma (Accounts & Finance)',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_prog_1',
        email: 'programme@etims2027.org',
        mobile: '9876543214',
        password_hash: hashedPassword,
        role: 'programme_chair',
        name: 'Dr. R. P. Yadav (Programme Chair)',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'usr_coord_1',
        email: 'coordinator@etims2027.org',
        mobile: '9876543215',
        password_hash: hashedPassword,
        role: 'coordinator',
        name: 'Dr. Manoj Tiwari (Event Coordinator)',
        is_verified: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]);
  }

  // 2. Announcements collection
  const annColl = db.collection('announcements');
  const annCount = await annColl.countDocuments({});
  if (annCount === 0) {
    console.log('[Seed] Seeding announcements...');
    await annColl.insertMany([
      {
        id: 'ann_1',
        title: 'ETIMS 2027 Call for Papers Announced',
        content: 'Submissions are now open for all 8 technical tracks. Early bird registration discount available until April 30, 2027.',
        category: 'General',
        date: '2027-01-15',
        is_ticker: 1,
        is_emergency: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 'ann_2',
        title: 'Keynote Speaker Confirmed: Dr. V. K. Saraswat',
        content: 'Member, NITI Aayog, Government of India, has kindly consented to deliver the inaugural keynote address.',
        category: 'Keynote',
        date: '2027-02-10',
        is_ticker: 1,
        is_emergency: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 'ann_3',
        title: 'IEEE Conference Publication Partnership',
        content: 'All accepted & presented papers will be submitted for inclusion in IEEE Xplore Digital Library indexed proceedings.',
        category: 'Publication',
        date: '2027-03-01',
        is_ticker: 0,
        is_emergency: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 'ann_4',
        title: 'Important Deadline Reminder for Full Paper Submission',
        content: 'Please ensure full manuscripts are uploaded in IEEE dual-column PDF format before May 31, 2027.',
        category: 'Deadline',
        date: '2027-03-15',
        is_ticker: 1,
        is_emergency: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 'ann_5',
        title: 'Accommodation Guidelines Released',
        content: 'Hostel and guest house booking details for outstation delegates are now available under the Venue & Stay section.',
        category: 'Venue',
        date: '2027-04-01',
        is_ticker: 0,
        is_emergency: 0,
        created_at: new Date().toISOString()
      }
    ]);
  }

  // 3. Fee Structures collection
  const feeColl = db.collection('fee_structures');
  const feeCount = await feeColl.countDocuments({});
  if (feeCount === 0) {
    console.log('[Seed] Seeding fee structures...');
    await feeColl.insertMany([
      {
        id: 'fee_ug_pg',
        category: 'UG / PG Students',
        code: 'UG_PG',
        early_inr: 1500,
        regular_inr: 2000,
        description: 'For currently enrolled undergraduate and postgraduate students with valid student ID card.',
        sort_order: 1
      },
      {
        id: 'fee_rs',
        category: 'Research Scholars (Ph.D. / PDF)',
        code: 'RESEARCH_SCHOLAR',
        early_inr: 2500,
        regular_inr: 3200,
        description: 'For registered doctoral research scholars and post-doctoral fellows.',
        sort_order: 2
      },
      {
        id: 'fee_ac',
        category: 'Academicians & Faculty',
        code: 'ACADEMICIAN',
        early_inr: 4000,
        regular_inr: 5000,
        description: 'For faculty members, professors, and scientists from academic & research institutions.',
        sort_order: 3
      },
      {
        id: 'fee_ind',
        category: 'Industry Delegates & R&D Professionals',
        code: 'INDUSTRY',
        early_inr: 6000,
        regular_inr: 7500,
        description: 'For corporate delegates, industry experts, and commercial R&D personnel.',
        sort_order: 4
      },
      {
        id: 'fee_foreign',
        category: 'Foreign Delegates (USD)',
        code: 'FOREIGN',
        early_inr: 150,
        regular_inr: 200,
        description: 'For international participants and authors attending from outside India (fee in USD).',
        sort_order: 5
      }
    ]);
  }

  // 4. Milestones collection
  const msColl = db.collection('milestones');
  const msCount = await msColl.countDocuments({});
  if (msCount === 0) {
    console.log('[Seed] Seeding milestones...');
    await msColl.insertMany([
      {
        id: 'ms_1',
        title: 'Call for Papers Launch',
        date: 'January 15, 2027',
        date_formatted: '15 Jan 2027',
        iso_date: '2027-01-15',
        type: 'submission',
        description: 'Official opening of submission portal for technical papers across all 8 tracks.',
        is_conference: 0,
        sort_order: 1
      },
      {
        id: 'ms_2',
        title: 'Early Bird Registration Opens',
        date: 'February 01, 2027',
        date_formatted: '01 Feb 2027',
        iso_date: '2027-02-01',
        type: 'registration',
        description: 'Registration portal goes live with discounted early-bird fee structure.',
        is_conference: 0,
        sort_order: 2
      },
      {
        id: 'ms_3',
        title: 'Full Paper Submission Deadline',
        date: 'May 31, 2027',
        date_formatted: '31 May 2027',
        iso_date: '2027-05-31',
        type: 'submission',
        description: 'Final deadline for manuscript upload (IEEE dual-column format).',
        is_conference: 0,
        sort_order: 3
      },
      {
        id: 'ms_4',
        title: 'Notification of Acceptance',
        date: 'June 20, 2027',
        date_formatted: '20 Jun 2027',
        iso_date: '2027-06-20',
        type: 'notification',
        description: 'Review committee review results and acceptance notifications emailed to authors.',
        is_conference: 0,
        sort_order: 4
      },
      {
        id: 'ms_5',
        title: 'Camera-Ready Paper & Registration Deadline',
        date: 'June 30, 2027',
        date_formatted: '30 Jun 2027',
        iso_date: '2027-06-30',
        type: 'registration',
        description: 'Deadline for camera-ready submission and mandatory author registration.',
        is_conference: 0,
        sort_order: 5
      },
      {
        id: 'ms_6',
        title: 'ETIMS 2027 Conference Commencement',
        date: 'July 23–24, 2027',
        date_formatted: '23–24 Jul 2027',
        iso_date: '2027-07-23',
        type: 'conference',
        description: 'In-person inaugural ceremony, keynote talks, technical sessions, and valedictory at NSIT Bihta.',
        is_conference: 1,
        sort_order: 6
      }
    ]);
  }

  console.log('[Seed] MongoDB Atlas seeding check completed.');
}
