# ETIMS 2027 Conference Platform: Project Documentation & Architecture
**Conference Notice Reference:** NSIT/DO/NOT/128/26  
**Host Institution:** Netaji Subhas Institute of Technology (NSIT), Bihta, Patna  

---

## 1. Executive Summary & System Overview
The **ETIMS 2027 Conference Web Platform** is an enterprise-grade academic conference management system built to handle delegate registrations, multi-track research paper submissions, peer-review tracking, payment reconciliation (PhonePe/UPI/Bank Transfer), cryptographic QR code badge generation, on-ground check-in scanner verification, and role-based staff administration.

### Live Production URLs
- **Frontend (Vercel):** [https://etims-2027-usai-ten.vercel.app/](https://etims-2027-usai-ten.vercel.app/)
- **Backend API (Vercel Functions):** [https://etims-backend.vercel.app/](https://etims-backend.vercel.app/)
- **Health Check Endpoint:** [https://etims-backend.vercel.app/api/health](https://etims-backend.vercel.app/api/health)
- **GitHub Repository:** [https://github.com/code-withaditya/ETIMS-2027](https://github.com/code-withaditya/ETIMS-2027)

---

## 2. System Architecture & Tech Stack
- **Frontend Layer:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Bootstrap 5, Lucide Icons. Designed with mobile-first responsiveness, sticky bottom navigation bars, slide-over navigation drawers, and touch-optimized tap targets (`min-h-[44px]`).
- **Backend API Layer:** Node.js, Express, TypeScript, JWT Stateless Session Authentication, Multer multipart file upload handling, Nodemailer with Gmail SMTP (secure TLS sockets), native Node.js crypto TOTP (RFC 6238). Deployed as serverless functions on **Vercel**.
- **Database Layer:** Neon Serverless PostgreSQL (`blue-bar-06584473` under organization `org-patient-queen-85796514`) accessed via the `pg` connection pool with SSL enforcement (`sslmode=require`).

---

## 3. Core Modules & Data Flow

### A. Delegate Authentication & Registration Pipeline
1. **Signup:** Delegates register with name, email, mobile number, and password. The system sends a 6-digit verification OTP via Gmail SMTP.
2. **Email Verification:** Once verified against database-backed OTP records with a 10-minute expiry, the delegate account is activated and an automated welcome email is dispatched.
3. **Profile & Paper Submission:** Delegates fill out their institutional affiliation, select from 8 Technical Tracks (T1–T8), and upload research manuscripts (PDF format, up to 10MB) stored ephemerally under `/tmp/uploads/manuscripts` on Vercel or cloud storage.
4. **Fee Calculation & Payment:** Registration fees are computed dynamically based on delegate category (Faculty, Industry, Research Scholar, UG Student, Attendee) and early-bird deadlines. Payments can be verified via PhonePe reference IDs and screenshot uploads.
5. **QR Code Generation:** Upon payment confirmation, the system generates a deterministic cryptographic QR pass payload (`ETIMS27|REG|<registrationId>|<checksum>`) rendered inside the delegate dashboard and sent via email confirmation.

### B. Staff Administration & Role-Based Access Control (RBAC)
- **Super Admin (`SUPER_ADMIN`):** Full platform control, managing staff accounts, important conference dates & milestones, fee structures, registration caps, and emergency announcements.
- **Conference Chair / Convenor (`CONFERENCE_ADMIN`):** High-level oversight, milestone management, and audit log inspection.
- **Programme Coordinator (`PAPER_COORDINATOR`):** Manages paper review pipelines, similarity scores, screening notes, and acceptance decisions.
- **Registration Desk Staff (`REGISTRATION_ADMIN` & `VOLUNTEER`):** Operates the on-ground QR code check-in scanner (`/admin/scan`) using html5-qrcode to instantly verify delegate passes and record entry timestamps.

---

## 4. Security Checklist & Hardening
- **Parameterized SQL Queries:** All database operations utilize `$1, $2, ...` query parameters via `pg.Pool`, completely preventing SQL injection vulnerabilities.
- **Authentication & RBAC:** Protected endpoints enforce strict JWT Bearer token validation and role-based permissions (`requireAuth`, `requireStaff`, `requireRole`).
- **Rate Limiting & Lockout:** In-memory tracking and database-backed lockout mechanisms mitigate brute-force attempts on staff and delegate login portals.
- **Environment Isolation:** Secrets (`JWT_SECRET`, `DATABASE_URL`, `SMTP_PASS`) are isolated in environment variables and excluded from version control via `.gitignore`.
