import bcrypt from 'bcryptjs';
import { db } from './database';

export function seedDatabase() {
  const staffCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE role != ?').get('DELEGATE') as { count: number };
  if (staffCount.count > 0) {
    console.log('[DB] Database already seeded.');
    return;
  }

  console.log('[DB] Seeding SQLite database with default records...');
  const now = new Date().toISOString();
  const saltRounds = 10;

  // 1. Super Admin
  const adminHash = bcrypt.hashSync('Admin@2027!', saltRounds);
  db.prepare(`
    INSERT INTO users (id, email, password_hash, role, name, is_verified, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
  `).run('staff-1', 'superadmin@etims.demo', adminHash, 'SUPER_ADMIN', 'Prof. Super Admin', now, now);

  // 2. Pre-seeded Delegate
  const delegatePass = bcrypt.hashSync('Etims@2027', saltRounds);
  db.prepare(`
    INSERT INTO users (id, email, mobile, password_hash, role, name, is_verified, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'DELEGATE', ?, 1, ?, ?)
  `).run('del-001', 'demo.delegate@nsiterp.in', '+919876543210', delegatePass, 'Dr. Priya Sharma', now, now);

  db.prepare(`
    INSERT INTO delegate_profiles (delegate_id, full_name, email, mobile, delegate_type, institution, department, designation, city, state, pincode, gender, dietary_preference, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'FACULTY', 'IIT Patna', 'Computer Science', 'Associate Professor', 'Patna', 'Bihar', '801106', 'Female', 'Vegetarian', ?, ?)
  `).run('del-001', 'Dr. Priya Sharma', 'demo.delegate@nsiterp.in', '+919876543210', now, now);

  // 3. Fee Structures
  const fees = [
    { id: 'fee-1', cat: 'Faculty / Academicians', code: 'FACULTY', early: 2500, reg: 3000, desc: 'For university and college faculty members', order: 1 },
    { id: 'fee-2', cat: 'Industry Professionals', code: 'INDUSTRY', early: 3500, reg: 4000, desc: 'For R&D engineers and industry practitioners', order: 2 },
    { id: 'fee-3', cat: 'Research Scholars / PG Students', code: 'SCHOLAR', early: 1500, reg: 2000, desc: 'For Ph.D., M.Tech., and P.G. research scholars', order: 3 },
    { id: 'fee-4', cat: 'UG Students', code: 'UG_STUDENT', early: 800, reg: 1000, desc: 'For undergraduate engineering and science students', order: 4 },
    { id: 'fee-5', cat: 'Non-presenting Co-author / Attendee', code: 'ATTENDEE', early: 500, reg: 500, desc: 'For listeners and co-authors attending without paper presentation', order: 5 },
  ];

  const insertFee = db.prepare(`
    INSERT INTO fee_structures (id, category, code, early_inr, regular_inr, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  fees.forEach(f => {
    insertFee.run(f.id, f.cat, f.code, f.early, f.reg, f.desc, f.order);
  });

  console.log('[DB] Seeding completed successfully.');
}
