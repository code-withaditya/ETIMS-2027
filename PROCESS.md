# ETIMS 2027 — Engineering & Process Log

## Project Overview & Current System Status
- **Platform:** ETIMS 2027 — 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (NSIT Bihta, Patna)
- **Tech Stack:** Next.js 14 (App Router, TypeScript, Bootstrap grid, Lucide icons) + Express & PostgreSQL (Supabase) + Vercel Blob (private manuscript storage) + Nodemailer (SMTP) + ImapFlow (IMAP)
- **Active Modules:**
  - Participant Portal (`/participant`, `/participant/fees`, `/participant/payment-status`, `/participant/submit-paper`, `/participant/status`, `/participant/certificates`)
  - Public Conference Pages (`/`, `/tracks`, `/topics/[code]`, `/committees`, `/important-dates`, `/venue`, `/verify-certificate`, `/privacy-policy`, `/terms`, `/refund-policy`, `/support`)
  - Staff & Super Admin CMS (`/admin`, `/admin/registrations`, `/admin/submissions`, `/admin/notice`, `/admin/announcements`, `/admin/email`, `/admin/volunteers`, `/admin/certificates`, `/admin/dates-fees`)

---

## Session Log

### 2026-12-22 — Admin ID Card Generator (Participants, Volunteers, Faculty), Committees/Advisory CMS & Optional Participant Photo
- **Problem Identified:**
  1. Admin Dashboard lacked a dedicated ID Card Generator menu option to bulk/single generate & download PDFs for Participants (whose payments were verified/submitted), Approved Volunteers, and manually entered Faculty/Teachers.
  2. Advisory Committee members on the landing page (`/`) and `/committees` lacked circular photo support and an Admin CMS editor to edit members, upload optional photos, or add teacher/volunteer coordinators.
  3. Participant registration (`/participant/register`) and profile (`/participant/profile`) lacked an optional portrait photo uploader (with avatar/initials fallback when skipped).
- **Fix Implemented:**
  1. Built `/admin/id-cards` (`frontend/src/app/admin/id-cards/page.tsx`) + `frontend/src/utils/idCardPdf.ts` and wired it into `AdminSidebar.tsx`, `AdminTabs.tsx`, `roles.ts`, and `admin/staff/page.tsx` with 3 tabs: Participant ID Cards (verified/submitted payment filter + QR pass), Approved Volunteer ID Cards, and Faculty / Teachers Manual ID Cards (persisted in `site_settings` `manual_id_cards` + 1-click import from Committees).
  2. Built `/admin/committees` (`frontend/src/app/admin/committees/page.tsx`) + `frontend/src/data/committeesData.ts`, backed by `site_settings` `committees_config`, and connected both `frontend/src/app/page.tsx` (Section 05) and `frontend/src/app/committees/page.tsx` to display Advisory Committee photos (initials fallback if blank) and Admin-added Volunteer/Teacher coordinators.
  3. Added optional portrait photo upload + compression (`frontend/src/utils/imageCompress.ts`) in `/participant/register` and `/participant/profile`, rendered it on the Participant Dashboard (`/participant`) Digital ID Card with avatar fallback, and exposed `photoUrl`/`photo_url` in `backend/src/controllers/delegates.controller.ts` and `payments.controller.ts`.
- **Files Modified / Created:**
  - `backend/src/controllers/delegates.controller.ts`, `backend/src/controllers/payments.controller.ts`
  - `frontend/src/types/index.ts`, `frontend/src/utils/imageCompress.ts`, `frontend/src/utils/idCardPdf.ts`, `frontend/src/data/committeesData.ts`, `frontend/src/config/roles.ts`
  - `frontend/src/components/admin/AdminSidebar.tsx`, `frontend/src/components/admin/AdminTabs.tsx`, `frontend/src/app/admin/staff/page.tsx`
  - `frontend/src/app/admin/id-cards/page.tsx`, `frontend/src/app/admin/committees/page.tsx`
  - `frontend/src/app/participant/register/page.tsx`, `frontend/src/app/participant/profile/page.tsx`, `frontend/src/app/participant/page.tsx`
  - `frontend/src/app/page.tsx`, `frontend/src/app/committees/page.tsx`, `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `83/83` static pages) exited with code `0`.
  3. Isolated `test_etims` schema E2E test (`scratch/test_idcards_and_committees.js`) verified profile save with & without optional photo (`200`), payment `photo_url` projection (`200`), `committees_config` (`200`), `manual_id_cards` (`200`), and approved volunteers (`200`).

### 2026-12-13 — Fix OTP Verification, Payment Parameter Mapping, DB Cold-Start Migrations & Admin Delegates List
- **Problem Identified:**
  1. `initDatabase()` in `backend/src/db/databasePg.ts` was never invoked at runtime in `backend/src/app.ts` or `server.ts`, so `ALTER TABLE` schema migrations (`registrations.is_early_bird`, `users.is_hidden`, etc.) did not run on cold start, causing `/api/payments/initiate` (`column "is_early_bird" does not exist`) and `/api/auth/verify-otp` (`Failed to verify OTP.`) to fail in production.
  2. `PaymentsController.initiatePayment` had a shifted SQL parameter list (`$10..$15` missing `bank_ref_no = txnRef` and missing the 15th parameter `updated_at`) and used `db.query` instead of `client.query` inside the transaction.
  3. `AuthController.requestOtp` queried `delegates` instead of `users` for duplicate email/mobile detection before sending OTP.
  4. `DelegatesController.listDelegates` returned snake_case DB columns (`name`, `delegate_type`, `id`) without mapping to the camelCase `DelegateProfile` fields expected by `/admin/delegates`, and `admin/delegates/page.tsx` silently swallowed API errors.
- **Fix Implemented:**
  1. Mounted an `/api` middleware in `backend/src/app.ts` calling `await initDatabase()` (cached singleton `initPromise` so it runs once per cold start).
  2. Added missing `ALTER TABLE users ADD COLUMN IF NOT EXISTS` (`is_hidden`, `is_verified`, `must_change_password`, `login_failed_count`, `locked_until`) and `registrations.is_early_bird` in `backend/src/db/databasePg.ts`.
  3. Fixed `AuthController.requestOtp` to check `users` (`LOWER(email) = $1 OR mobile = $2`) before issuing OTPs, returning `409` with `accountExists: true` when already registered.
  4. Fixed `PaymentsController.initiatePayment` parameter alignment (`$1..$15`) and transaction query (`client.query`).
  5. Mapped `DelegatesController.listDelegates` rows with `mapProfileRow` + payment fields, and surfaced API errors in `frontend/src/app/admin/delegates/page.tsx`.
- **Files Modified:**
  - `backend/src/app.ts`
  - `backend/src/db/databasePg.ts`
  - `backend/src/controllers/auth.controller.ts`
  - `backend/src/controllers/payments.controller.ts`
  - `backend/src/controllers/delegates.controller.ts`
  - `frontend/src/app/admin/delegates/page.tsx`
  - `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `81/81` static pages) exited with code `0`.
  3. Deploy backend + frontend to Vercel, then test `/participant/signup` (duplicate check + OTP verify), `/participant/fees` (UTR + screenshot submit), and `/admin/delegates` + `/admin/registrations` (live PostgreSQL records + payment approval).

### 2026-12-13 — Fix Payment Proof Submission Stuck State & Admin Dashboard DB Sync
- **Problem Identified:**
  1. On `/participant/fees/`, clicking **Submit Payment Proof** set `submitRef.current = true` without resetting it in `finally` or catching API errors, and `PaymentService.completeBankTransferPayment` returned `null` when the registration wasn't in `localStorage`, wiping `activeReg` to `undefined` or leaving the button stuck on `"Submitting…"`.
  2. `/admin` (`frontend/src/app/admin/page.tsx`) only read `localStorage` (`PaperService`, `PaymentService`, `DelegateService`), so participant registrations, fees, and profiles did not appear in the Admin Dashboard.
- **Fix Implemented:**
  1. Reset `submitRef.current = false` in `finally`, added `catch` error display (`paymentSubmitError`), set `activeReg` directly to `PENDING_VERIFICATION` from `/payments/initiate`, and redirected to `/participant/payment-status`.
  2. Wired `/admin` to fetch live `/payments`, `/delegates`, and `/papers` from PostgreSQL via `Promise.allSettled`.
- **Files Modified:**
  - `frontend/src/app/participant/fees/page.tsx`
  - `frontend/src/app/admin/page.tsx`
  - `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd frontend && npm run build` passes cleanly.
  2. Submit UTR + screenshot on `/participant/fees/` -> transitions immediately to `/participant/payment-status` (`Pending Verification`), appears in `/admin` & `/admin/registrations` as pending, and verifying in admin unlocks the QR pass & PDF receipt + triggers the confirmation email.

### 2026-12-13 — Fast Login, Payment Confirmation Flow, Admin Data Sync & Process Tracking
- **Problem Identified:**
  1. Session verification (`/api/auth/me`) and login routes ran redundant DB queries (`SELECT 1` middleware + sequential `users` and `delegate_profiles` queries) and lacked a dedicated payment confirmation view after proof submission.
  2. Needed explicit verification of SMTP email triggers on admin payment verification and live participant/payment sync in `/admin`.
- **Fix Implemented:**
  1. Removed per-request `SELECT 1` middleware in `backend/src/app.ts`, combined `/api/auth/me` into a single `LEFT JOIN` query, raised Vercel DB pool `max` to `6`, and added local JWT expiry + in-flight deduplication in `DelegateAuthProvider.tsx`.
  2. Created `/participant/payment-status` (`frontend/src/app/participant/payment-status/page.tsx`) showing UTR/reference, verification status, receipt number, and email notification status.
  3. Verified `POST /api/payments/verify` triggers `sendMail('payment_approved', ...)` with attached PDF receipt and logs to `email_logs`; `/admin/registrations` and `/admin` sync directly from PostgreSQL.
- **Files Modified / Created:**
  - `frontend/src/app/participant/payment-status/page.tsx` (created)
  - `PROCESS.md` (created)
  - `backend/src/app.ts`, `backend/src/db/databasePg.ts`, `backend/src/controllers/auth.controller.ts`
  - `frontend/src/context/DelegateAuthProvider.tsx`
- **Verification & Test Steps:**
  1. Run `cd backend && npm run build` (`npx tsc` exits `0`).
  2. Run `cd frontend && npm run build` (`next build` exits `0`).
  3. Sign in as a participant, submit payment proof on `/participant/fees`, verify `/participant/payment-status` displays UTR + status, approve in `/admin/registrations`, and confirm `email_logs` records `SENT`.

---

## Known Issues / Next Steps Checklist
- [ ] Run `git push origin main` from a local terminal with trusted GitHub SSL roots to deploy pending commits to Vercel.
- [ ] Set `IMAP_APP_PASSWORD` in Vercel Backend Environment Variables for `etims.notification.nsit@gmail.com` inbox sync.
- [ ] Run `cd backend && npm run db:migrate-volunteers` once against live `DATABASE_URL` to hash any legacy volunteer passwords.

---

> **Mandatory Rule for All Future Work:** Whenever any feature, bug fix, or update is worked on in this project, ALWAYS update `PROCESS.md` at the end of the task with the problem identified, fix implemented, modified/created files, and verification steps before finishing.
