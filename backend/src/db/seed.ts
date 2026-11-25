import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { BROCHURE_DATA } from '../config/brochureData';
import { STAFF_ROLES } from '../config/roles';

export function seedDatabase(db: Database.Database) {
  const staffCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE role != ?').get('DELEGATE') as { count: number };

  if (staffCount.count === 0) {
    console.log('[SEED] Seeding 6 Staff Admin accounts (Password: Etims@2027)...');

    const universalPasswordHash = bcrypt.hashSync('Etims@2027', 10);
    const now = new Date().toISOString();

    const insertUser = db.prepare(`
      INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    Object.values(STAFF_ROLES).forEach((role) => {
      const id = `staff_${role.id.toLowerCase()}`;
      insertUser.run(
        id,
        role.defaultEmail,
        null,
        universalPasswordHash,
        role.id,
        role.label,
        now,
        now
      );
    });

    console.log('[SEED] Staff Admin accounts created successfully.');
  }

  // Seed Milestones
  const milestoneCount = db.prepare('SELECT COUNT(*) as count FROM milestones').get() as { count: number };
  if (milestoneCount.count === 0) {
    console.log('[SEED] Seeding brochure milestones...');
    const insertMilestone = db.prepare(`
      INSERT INTO milestones (id, title, date, date_formatted, iso_date, type, description, is_conference, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    BROCHURE_DATA.milestones.forEach((m) => {
      insertMilestone.run(
        m.id,
        m.title,
        m.date,
        m.dateFormatted,
        m.isoDate,
        m.type,
        m.description,
        m.isConference ? 1 : 0,
        m.sortOrder
      );
    });
  }

  // Seed Fee Structures
  const feeCount = db.prepare('SELECT COUNT(*) as count FROM fee_structures').get() as { count: number };
  if (feeCount.count === 0) {
    console.log('[SEED] Seeding brochure fee structures...');
    const insertFee = db.prepare(`
      INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    BROCHURE_DATA.feeStructure.forEach((f) => {
      insertFee.run(
        `fee_${f.code.toLowerCase()}`,
        f.category,
        f.code,
        f.earlyInr,
        f.regularInr,
        f.description,
        f.sortOrder
      );
    });
  }

  // Seed Announcements
  const announcementCount = db.prepare('SELECT COUNT(*) as count FROM announcements').get() as { count: number };
  if (announcementCount.count === 0) {
    console.log('[SEED] Seeding default brochure announcements...');
    const insertAnnouncement = db.prepare(`
      INSERT INTO announcements (id, title, content, category, date, is_ticker, is_emergency, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    BROCHURE_DATA.announcementsDefault.forEach((a) => {
      insertAnnouncement.run(
        a.id,
        a.title,
        a.content,
        a.category,
        a.date,
        a.isTicker,
        a.isEmergency,
        new Date().toISOString()
      );
    });
  }

  // Seed Demo Delegate Account
  const demoDelegate = db.prepare('SELECT * FROM users WHERE email = ?').get('demo.delegate@nsiterp.in');
  if (!demoDelegate) {
    console.log('[SEED] Seeding sample Demo Delegate account & submission...');
    const now = new Date().toISOString();
    const delegateId = 'del_demo_2027';
    const pwdHash = bcrypt.hashSync('Etims@2027', 10);

    db.prepare(`
      INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'DELEGATE', ?, 1, ?, ?)
    `).run(
      delegateId,
      'demo.delegate@nsiterp.in',
      '+91 9876543210',
      pwdHash,
      'Dr. Priya Sharma',
      now,
      now
    );

    // Profile
    db.prepare(`
      INSERT INTO delegate_profiles (
        delegate_id, full_name, email, mobile, delegate_type, institution,
        department, designation, city, state, pincode, is_complete, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      delegateId,
      'Dr. Priya Sharma',
      'demo.delegate@nsiterp.in',
      '+91 9876543210',
      'FACULTY',
      'Netaji Subhas Institute of Technology (NSIT)',
      'Department of Computer Science and Engineering',
      'Associate Professor',
      'Patna',
      'Bihar',
      '801106',
      now,
      now
    );

    // Sample Paper
    const paperId = 'ETIMS27-T1-001';
    db.prepare(`
      INSERT INTO papers (
        id, delegate_id, track_id, track_name, title, abstract, keywords,
        status, screening_notes, similarity_score, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', 'Initial screening passed. Similarity below 12%.', 11.4, ?, ?)
    `).run(
      paperId,
      delegateId,
      'T1',
      'Computer Science and Artificial Intelligence',
      'Edge-Assisted Federated Deep Learning Frameworks for Real-Time Predictive Health Monitoring in Distributed Environments',
      'Recent breakthroughs in Internet of Medical Things (IoMT) devices and wearable healthcare monitors have spurred significant interest in continuous vital telemetry analysis. However, real-time physiological signal classification poses formidable difficulties with respect to patient data confidentiality, transmission bandwidth bottlenecks, and centralized server latency. This research paper presents an innovative, privacy-preserving federated deep learning framework optimized for decentralized edge-computing architectures in clinical environments. Local models are continuously trained across resource-constrained edge gateways deployed within hospital local-area networks, transmitting only encrypted parameter gradient tensors to the aggregation server using homomorphic differential privacy techniques. An adaptive asynchronous consensus optimizer mitigates straggler node latency by weighting gradient contributions inversely proportional to communication delay and packet drop statistics. Empirical evaluations conducted on multimodal physiological benchmark datasets demonstrate that our proposed decentralized architecture attains an overall classification accuracy of 96.84%, closely matching centralized deep architectures while simultaneously reducing WAN bandwidth demands by 78.4%. Furthermore, comprehensive adversarial penetration experiments reveal robust resilience against model inversion and membership inference attacks. The framework fulfills stringent healthcare privacy compliance standards and demonstrates feasibility for practical deployment across distributed hospital networks.',
      'Federated Learning, Edge Computing, IoMT, Deep Learning, Healthcare Informatics',
      now,
      now
    );

    // Paper Author
    db.prepare(`
      INSERT INTO paper_authors (id, paper_id, name, email, affiliation, is_corresponding, is_presenting, author_order)
      VALUES (?, ?, ?, ?, ?, 1, 1, 1)
    `).run(
      'auth_001',
      paperId,
      'Dr. Priya Sharma',
      'demo.delegate@nsiterp.in',
      'Netaji Subhas Institute of Technology, Bihta',
    );

    // Sample Registration & QR Pass
    const regId = 'REG-2027-001';
    const qrPayload = 'ETIMS27|REG|REG-2027-001|A4B9F1';

    db.prepare(`
      INSERT INTO registrations (
        id, delegate_id, category_code, category_name, is_early_bird,
        base_fee, amount_paid, payment_status, payment_mode, phonepe_txn_id,
        bank_ref_no, paid_at, receipt_number, qr_payload, is_checked_in, created_at, updated_at
      ) VALUES (?, ?, 'FACULTY', 'Faculty / academicians', 1, 2500, 2500, 'SUCCESS', 'UPI_QR', 'PPE_TXN_98721034', 'HDFC98217342', ?, 'INV-ETIMS-2027-001', ?, 0, ?, ?)
    `).run(
      regId,
      delegateId,
      now,
      qrPayload,
      now,
      now
    );

    // Initial Audit Log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, 'system', 'System Seeder', 'SUPER_ADMIN', 'DATABASE_INITIALIZATION', 'Initialized SQLite database with brochure defaults and sample data.', '127.0.0.1')
    `).run(
      'audit_001',
      now
    );

    console.log('[SEED] Demo Delegate data seeded successfully.');
  }
}
