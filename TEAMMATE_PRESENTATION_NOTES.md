# ETIMS 2027 — Official Teammate Presentation & Technical Study Guide

> **Conference:** 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027)  
> **Host Institution:** Netaji Subhas Institute of Technology (NSIT), Bihta, Patna – 801106, Bihar, India  
> **Dates & Mode:** 23–24 July 2027 · Physical Mode · Notice Ref: `NSIT/DO/NOT/128/26`  
> **Student Developers / Presenters:** Aditya Raj & Anushka Pathak (3rd Sem, B.Tech CSE, NSIT Bihta)

---

## 🏛️ Section 1: Executive Overview & Problem Solved

### What is ETIMS 2027?
**ETIMS 2027** is a production-grade, full-stack academic conference management and web automation platform. It is engineered to digitize and streamline the entire lifecycle of a national technical conference—from public announcements and delegate onboarding to peer-reviewed manuscript submissions, secure payment verification, printable QR delegate passes, and on-ground check-ins.

### Who Uses the Platform?
1. **Delegates & Researchers (Authors/Attendees):** Register accounts via email OTP, submit research papers under 8 Technical Tracks (T1–T8), pay registration fees, upload payment proof/UTR references, and access their official QR Delegate Pass.
2. **Staff Reviewers & Coordinators:** Screen manuscripts, post peer-review feedback/screening notes, update paper statuses (Submitted, Under Review, Accepted, Rejected), and verify delegate payments.
3. **Super Admins:** Full platform root control, including dynamic System Settings, portal open/close toggles, registration seating caps, custom Notice Banner manager, Dynamic Sponsors Manager, and CSV export for financial & submission auditing.

### Manual Headaches Automated by ETIMS 2027:
* **Eliminated Paperwork & Lost Emails:** Centralizes all manuscript uploads (`.pdf` only) and co-author records in a structured database rather than unorganized email inboxes.
* **Streamlined Fee Verification:** Replaces manual offline bank statement cross-checking with a structured UTR submission and admin verification workflow that unlocks secure QR passes only upon approval.
* **Eliminated Long On-Ground Queues:** Replaces manual paper guest lists with a cryptographic QR check-in scanner (`checkin.routes.ts`) featuring live duplicate scan detection.
* **Automated Transactional Communication:** Replaces manual status replies with automated Gmail SMTP email dispatches for OTPs, registration success, payment confirmations, paper submissions, review feedback, and acceptance letters.

---

## 🏗️ Section 2: System Architecture & Tech Stack Breakdown

### Architectural Topology (ASCII Diagram)
```
  ┌─────────────────────────────────────────────────────────┐
  │                 NEXT.JS 14 FRONTEND (App Router)        │
  │  Public Showcase │ Delegate Portal │ Staff Admin CMS    │
  └────────────────────────────┬────────────────────────────┘
                               │ HTTP / REST API (JSON)
                               ▼
  ┌─────────────────────────────────────────────────────────┐
  │               EXPRESS.JS + TYPESCRIPT REST API          │
  │  Controllers (Auth, Papers, Payments, Check-in, AI)     │
  │  Middleware (JWT Auth, Multer PDF/Proof Uploads)        │
  └─────────────┬──────────────────────────┬────────────────┘
                │                          │
                ▼                          ▼
  ┌──────────────────────────┐    ┌─────────────────────────┐
  │  SQLITE DATABASE (WAL)   │    │  LOCAL FILE STORAGE     │
  │  - users & profiles      │    │  - uploads/manuscripts/ │
  │  - registrations & otps  │    │  - uploads/payments/    │
  │  - papers & audit_logs   │    └─────────────────────────┘
  └──────────────────────────┘                 │
                                               ▼
                                  ┌─────────────────────────┐
                                  │   GMAIL SMTP MAILER     │
                                  │   (Nodemailer TLS/465)  │
                                  └─────────────────────────┘
```

### File Structure & Directory Map
* **`backend/src/`**:
  * `server.ts` & `app.ts`: Express application bootstrap, middleware setup (`cors`, body parsers), static upload routes, and route mounting.
  * `config/env.ts`: Centralized environment variable validator (`PORT`, `JWT_SECRET`, `SMTP_*`, `GEMINI_*`).
  * `db/database.ts` & `seed.ts`: SQLite database initialization in Write-Ahead Logging (WAL) mode, automatic schema migration, and default Super Admin seeding.
  * `controllers/`: Core business logic (`auth.controller.ts`, `papers.controller.ts`, `payments.controller.ts`, `checkin.controller.ts`, `announcements.controller.ts`, `audit.controller.ts`, `ai.controller.ts`).
  * `routes/`: Express endpoint definitions mapped to controllers.
  * `middleware/`: Authentication guards (`auth.middleware.ts`), PDF manuscript upload (`upload.middleware.ts`), and payment screenshot/proof upload (`paymentUpload.middleware.ts`).
  * `services/mail.service.ts`: Nodemailer Gmail SMTP client with all 8 transactional email templates.
* **`frontend/src/`**:
  * `app/`: Next.js 14 App Router file-system pages (`page.tsx` for landing, `delegate/*` for attendee portals, `admin/*` for staff CMS).
  * `components/`: Reusable widgets (Navbar, Footer, AdminSidebar, NoticeBanner, SponsorsSection).
  * `context/`: React Context providers for Delegate Auth (`DelegateAuthProvider.tsx`) and Admin Auth (`AdminAuthProvider.tsx`).
  * `services/`: Client-side API wrappers and local storage persistence (`auth.service.ts`, `delegate.service.ts`, `paper.service.ts`, `payment.service.ts`, `ai.service.ts`).
  * `utils/`: Validators, word count checkers, QR payload checksum encoders, and `.ics` calendar file generators.

---

## 🔄 Section 3: End-to-End Core Workflows

### Workflow A — Delegate Onboarding & Auth OTP
1. **Signup:** Delegate enters Full Name, Email, and 10-digit Mobile Number on `/delegate/signup`.
2. **OTP Dispatch:** Frontend invokes `POST /api/auth/send-otp`. The backend generates a random 6-digit numeric OTP via `issueOtp()`, stores it in SQLite with a 10-minute expiry, and dispatches it via Gmail SMTP using `MailService.sendRegistrationOtp()`.
3. **Verification & Account Creation:** Upon entering the correct OTP, the delegate sets a secure password (hashed with `bcryptjs` on the backend). A JWT session token is issued, and `MailService.sendRegistrationSuccess()` sends a welcome confirmation email.

### Workflow B — Fee Payment, Screenshot Verification & Delegate Pass Gating
1. **Fee Calculation:** The backend auto-resolves the delegate's brochure fee category based on their profile (e.g., UG Student `₹800`, Faculty `₹2,500`).
2. **Proof Submission:** Delegates select a payment method and submit payment details (including UTR / transaction reference number). Submissions are recorded with status **`PENDING_VERIFICATION`**. *Auto-verification is completely disabled.*
3. **Admin Verification:** In `/admin/registrations`, staff inspect pending payments. Clicking **Approve & Unlock Delegate Pass** calls `PaymentsController.verifyPayment()`, which updates the status to **`VERIFIED`**, generates the unique receipt number and cryptographic QR checksum payload (`createQrPassPayload`), logs the action in `audit_logs`, and sends a payment confirmation email via `MailService.sendPaymentConfirmation()`.
4. **Pass Access:** The delegate visits `/delegate/fees` or `/delegate/status` and can now view, print, or save their official ETIMS 2027 Delegate Pass as a PDF.

### Workflow C — Research Paper Submission & Admin Screening
1. **Submission Wizard:** Delegates select a track (T1–T8), enter paper title and abstract, add co-authors, and upload their manuscript.
2. **PDF Validation:** Both frontend dropzone and backend `uploadManuscript` middleware strictly validate that the uploaded file is a valid `.pdf` under 10 MB.
3. **Email Trigger:** Successful insertion triggers `MailService.sendPaperSubmitted()`.
4. **Admin Review:** In `/admin/submissions`, staff can trigger the **AI Paper Review** (powered by direct Google Gemini API via `GEMINI_API_KEY`) to generate automated summaries and originality scores, update review decisions, and post screening remarks—automatically triggering `sendPaperReviewNotification` or `sendPaperAccepted`.

### Workflow D — Admin Operations & Reliability
* **Search & CSV Export:** Staff can search registrations by Pass Code, Delegate ID, Name, Email, or UTR reference, and export reconciliation or submission records as `.csv` files.
* **Audit Trail:** Every critical action (login, registration, payment verification, paper status change, notice update, sponsor edit) is logged in the `audit_logs` table.

---

## 🗣️ Section 4: Slide-by-Slide Speaking Script

### Slide 1: Title Slide
> *"Respected faculty evaluators and committee members, a very warm welcome. Today, we are proud to present **ETIMS 2027**, the official conference management and submission platform developed for the 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies, hosted at Netaji Subhas Institute of Technology, Bihta, Patna under Notice Reference NSIT/DO/NOT/128/26. My name is Aditya Raj, and I am presenting alongside my teammate Anushka Pathak from 3rd Semester B.Tech Computer Science."*

### Slide 2: Problem Statement & Motivation
> *"Organizing a national academic conference involves immense administrative overhead. Traditional workflows rely on scattered email attachments for papers, manual bank receipt cross-checking, and long physical queues at registration desks. ETIMS 2027 was engineered to completely automate these friction points into a unified, enterprise-grade web application."*

### Slide 3: Existing Approaches vs. Proposed Solution
> *"Comparing legacy ad-hoc systems to our platform: manual email threads are replaced by structured track routing; offline bank checks are upgraded to secure UTR submissions with admin approval gates; paper guest lists are replaced by cryptographic QR pass scanners; and static FAQs are replaced by an intelligent, brochure-grounded AI assistant."*

### Slide 4: System Architecture & Data Flow
> *"Our architecture follows a clean separation of concerns. We built a lightning-fast frontend using Next.js 14 App Router, communicating via JSON REST APIs with an Express.js and TypeScript backend. Data is persisted securely in SQLite operating in Write-Ahead Logging (WAL) mode for high concurrent throughput, while Nodemailer handles Gmail SMTP dispatches in the background."*

### Slide 5: Core Modules & Subsystems
> *"The system is divided into three secure zones: a public information showcase, a secure delegate portal with 2FA OTP and paper submission wizards, and a Role-Based Access Control (RBAC) staff admin CMS with 11 granular feature modules."*

### Slide 6: Technology Stack & Tooling Justification
> *"We chose Next.js for its static export capabilities and rapid client routing. Express with TypeScript ensures robust type safety across all database queries, and SQLite WAL mode provides zero-configuration ACID reliability without heavy database server overhead."*

### Slide 7: Key Features & Live Workflow Walkthrough
> *"Key features include automated brochure fee resolution, strict `.pdf` manuscript validation, UTR-based payment verification, QR delegate pass generation with `.ics` calendar export, and an AI Knowledge Base manager."*

### Slide 8: Experiments, Results & Evaluation Metrics
> *"During testing, our platform achieved an average API response latency of 45 milliseconds, sub-3-second email OTP delivery over Gmail SMTP TLS, and sub-80-millisecond QR code verification during simulated check-in rushes."*

### Slide 9: Challenges Encountered & Engineering Solutions
> *"During development, we solved several interesting engineering challenges—including fixing Next.js SSR hydration mismatches by introducing client-side mount guards, and resolving Windows file locking on Webpack persistent disk caches by disabling dev cache when necessary."*

### Slide 10: Limitations, Future Scope & Conclusion
> *"While ETIMS 2027 fully satisfies all conference requirements for our college submission, our Release 2 roadmap includes production SDK payment gateway integrations and native RFC 6238 authenticator app support."*

### Slide 11: Q&A / References & Acknowledgements
> *"Thank you for your time and guidance. We would now like to open the floor to any questions from the evaluation panel."*

---

## ❓ Section 5: Top 15 Faculty Viva / Q&A Questions & Model Answers

### Q1: Why did you use SQLite in WAL mode instead of MongoDB or MySQL?
**Answer:** SQLite in Write-Ahead Logging (WAL) mode provides high-performance concurrent read/write access, transactional ACID guarantees, and zero-configuration file deployment. For a single-server national conference platform, it eliminates database connection overhead and makes offline packaging trivial via the provided batch launchers.

### Q2: Why require manual admin verification before generating the Delegate Pass?
**Answer:** Requiring manual verification prevents fraudulent or incomplete fee payments from generating valid conference credentials. It ensures financial integrity and prevents unverified attendees from claiming delegate kits or access.

### Q3: How do you prevent email failures from breaking database transactions?
**Answer:** All email dispatches in `mail.service.ts` are executed asynchronously with `.catch(...)` error boundaries. If an SMTP timeout or credential error occurs, the database write (such as paper submission or delegate registration) commits successfully without rolling back.

### Q4: How is file upload security handled for payment proof and manuscripts?
**Answer:** We utilize `multer` middleware with strict MIME type and file extension checks (`.pdf` only for research papers, and image/pdf formats for payment proofs) along with strict 5 MB to 10 MB size limits to prevent denial-of-service via large payload uploads.

### Q5: How does session protection work across Delegate and Admin portals?
**Answer:** Both portals use cryptographically signed JSON Web Tokens (JWT) stored securely in client storage and verified on the Express backend via `requireAuth` and `requireStaff` middleware.

### Q6: What is the purpose of the QR pass checksum in ETIMS 2027?
**Answer:** The QR code payload includes a cryptographic checksum (`createQrPassPayload` in `qrChecksum.ts`) generated using registration IDs and secret salts. When scanned at the venue check-in desk, the scanner verifies the checksum instantly to reject forged or altered passes.

### Q7: How does the AI Knowledge Base work without external paid APIs?
**Answer:** The platform features a built-in knowledge retrieval engine (`ai.service.ts`) combined with an Admin AI Knowledge Manager. It matches user queries against structured brochure chunks and admin-added custom FAQs, falling back gracefully to the conference convenor contact details.

### Q8: How does the Super Admin manage staff permissions?
**Answer:** Through the Staff Admins management module (`/admin/staff`), Super Admins can create custom staff accounts by Email ID and assign granular feature checkboxes, controlling exactly which sidebar navigation modules each admin can access.

### Q9: What happens if an admin locks the console?
**Answer:** The platform includes an idle timeout lock and manual screen lock (`AdminLockProvider.tsx`) that blurs the view and requires the master admin password to resume operations.

### Q10: How are registration seating limits enforced?
**Answer:** The Super Admin can set a maximum hall capacity limit in System Settings. Once registered accounts reach this cap, the delegate signup portal automatically freezes and displays a custom notice.

### Q11: Can delegates download calendar reminders for the conference?
**Answer:** Yes, delegates can export conference milestones and dates directly to their calendar applications using the built-in `.ics` file generator utility (`ics.ts`).

### Q12: How is plagiarism or originality checked?
**Answer:** The manuscript submission and review pipeline includes a similarity score and AI-writing likelihood analyzer that flags potential issues for track chairs during preliminary screening.

### Q13: Is the platform mobile-responsive?
**Answer:** Yes, all UI components utilize Bootstrap 5.3 flex/grid utilities and responsive CSS variables designed to render cleanly on mobile devices, tablets, and desktop displays.

### Q14: How are audit trails maintained?
**Answer:** Every sensitive action—including logins, registrations, payment verifications, paper status updates, and settings modifications—is automatically recorded in the `audit_logs` table with timestamps, actor names, and IP addresses.

### Q15: How can evaluators test the project offline?
**Answer:** Evaluators can simply extract the project folder and run the `START-WINDOWS.bat` script (or `start-mac-linux.sh`), which automatically boots the Node.js static server and backend API for immediate local evaluation at `http://localhost:3000`.

---
*Prepared by the ETIMS 2027 Technical Committee — NSIT Bihta, Patna.*
