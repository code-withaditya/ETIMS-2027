# ETIMS 2027 — Engineering & Process Log

## Project Overview & Current System Status
- **Platform:** ETIMS 2027 — 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (NSIT Bihta, Patna)
- **Tech Stack:** Next.js 14 (App Router, TypeScript, Bootstrap grid, Lucide icons) + Express & PostgreSQL (Supabase) + Vercel Blob (private manuscript storage) + Nodemailer (SMTP) + ImapFlow (IMAP)
- **Active Modules:**
  - Participant Portal (`/participant`, `/participant/fees`, `/participant/payment-status`, `/participant/submit-paper`, `/participant/status`, `/participant/certificates`)
  - Public Conference Pages (`/`, `/tracks`, `/topics/[code]`, `/committees`, `/important-dates`, `/venue`, `/verify-certificate`, `/privacy-policy`, `/terms`, `/refund-policy`, `/support`)
  - Staff & Super Admin CMS (`/admin`, `/admin/registrations`, `/admin/accommodation`, `/admin/registration-form`, `/admin/id-cards`, `/admin/committees`, `/admin/submissions`, `/admin/notice`, `/admin/announcements`, `/admin/email`, `/admin/volunteers`, `/admin/certificates`, `/admin/dates-fees`)

---

## Session Log

### 2026-12-22 — Refresh Session Persistence Fix, Clean Institutional Countdown, Venue Map Embed, TOTP Activation & High-Security Participant Deletion
- **Problem Identified:**
  1. Refreshing participant pages (e.g. `/participant/fees`) could log participants out unexpectedly because `DelegateService.saveSession` cleared `localStorage` (`etims.jwt_token` / `etims.delegateSession`) and `DelegateService.getSession` checked `Date.now() - session.loginTime > 30 minutes` using a non-refreshed `loginTime` (and `AuthService.getSession` had the same 15-minute `loginTime` bug).
  2. The unified `#countdown` milestone block on `frontend/src/app/page.tsx` looked cramped with truncated descriptions and repeated `PROVISIONAL` labels inside every row; `/venue` showed undecided Transit Distances & Secretariat Helpdesk hours instead of an embedded campus map.
  3. `/admin/settings` needed a Super Admin directory console to view all participants and permanently delete records with a re-typed confirmation safeguard, real Multi-Factor Authentication (TOTP) wiring instead of a disabled placeholder, and clear wording that Browser Reset clears local browser storage only.
- **Fix Implemented:**
  1. Updated `frontend/src/services/delegate.service.ts` (`saveSession` & `getSession`), `frontend/src/context/DelegateAuthProvider.tsx`, and `frontend/src/services/auth.service.ts` to persist role tokens across refreshes with sliding `expiresAt`, restore valid JWT sessions immediately on mount, never log out on transient network errors, and respect cross-tab signout safely.
  2. Redesigned `#countdown` in `frontend/src/app/page.tsx` with clean institutional spacing, readable row titles, crisp date badges, and a focused right-hand spotlight card; replaced undecided transit/helpdesk boxes on `frontend/src/app/venue/page.tsx` with an embedded `"Meet Us Here!"` Google Maps iframe and added `https://maps.google.com https://www.google.com` to `frame-src` CSP in `frontend/next.config.js`.
  3. Added `DELETE /api/delegates/:id` (`DelegatesController.deleteDelegate`, `SUPER_ADMIN` only, requiring exact `DELETE <email>` confirmation phrase + transactional cleanup + `audit_logs` record) in `backend/src/controllers/delegates.controller.ts` & `backend/src/routes/delegates.routes.ts`.
  4. Built `/admin/settings/participants` (`frontend/src/app/admin/settings/participants/page.tsx`) with live participant directory, search, and re-type confirmation modal (with paste blocked); wired Multi-Factor Authentication (TOTP) QR setup/enable/disable and clarified Factory Reset Browser Store wording in `frontend/src/app/admin/settings/page.tsx`.
- **Files Modified / Created:**
  - `backend/src/controllers/delegates.controller.ts`, `backend/src/routes/delegates.routes.ts`
  - `frontend/next.config.js`, `frontend/src/services/delegate.service.ts`, `frontend/src/services/auth.service.ts`, `frontend/src/context/DelegateAuthProvider.tsx`
  - `frontend/src/app/page.tsx`, `frontend/src/app/venue/page.tsx`, `frontend/src/app/admin/settings/page.tsx`, `frontend/src/app/admin/settings/participants/page.tsx` (new), `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) + `cd frontend; npm run build` (`next build`).
  2. Isolated `test_etims` schema test (`scratch/test_delete_delegate.js`) testing wrong phrase rejection (`400`), exact `DELETE <email>` cascade removal (`200`), and `DELETE_PARTICIPANT_PERMANENT` audit logging, then dropping `test_etims`.

### 2026-12-22 — Virtual ID Photo Toggle, Volunteer Admin Tools, Public Page Polish, Official Inquiries & PostgreSQL Staff RBAC
- **Problem Identified:**
  1. Participant Virtual ID cards on `/participant` needed direct photo upload/toggle alongside the stylized avatar options.
  2. Volunteer portal (`/volunteers`) lacked Volunteer ID PDF download, Food Pass/Hostel badges on Helpdesk lookup, and 1-click Participant Badge PDF printing for verified participants.
  3. Homepage had duplicate date blocks (`#countdown` + lower `SECTION 03 · MILESTONE TIMELINE`); `/important-dates` and `/schedule` needed clickable route hyperlinks; `/submission` had two duplicate sign-in/submit buttons; `/venue` right card had empty space above Google Maps; `/contact` form submitted only in local React state without saving to DB or emailing Admin.
  4. Admin Dashboard Overview (`/admin`), `/admin/submissions`, and `/admin/registrations` needed a live `Refresh Database` button and cleaner executive KPI strips.
  5. Staff Admin accounts, assigned module permissions, and Super Admin credential edits in `/admin/staff` were stored in browser `localStorage`, conflicting with PostgreSQL RBAC and dev-seeding a duplicate `SUPER_ADMIN` (`admin@nsiterp.in` alongside `ADMIN_EMAIL`), and new Staff Admins did not receive their login credentials via email.
- **Fix Implemented:**
  1. Added in-card `Upload Photo` / `Change Photo` + `Use Uploaded Photo` / stylized avatar toggle on `frontend/src/app/participant/page.tsx` using `compressPortraitPhoto` and `DelegateService.saveProfileRemote`.
  2. Extended `VolunteersController.helpdeskSearch` (`backend/src/controllers/volunteers.controller.ts`) with safe non-PII `participantCode`, `mealNeeded`, `mealPreference`, `accommodationStatus`, and `photoUrl`; added `Download Volunteer ID (PDF)`, Food Pass/Hostel badges, and `Print ID Card` (`downloadIdCardsPdf`) in `frontend/src/app/volunteers/page.tsx`.
  3. Unified `#countdown` + numbered roadmap inside `frontend/src/app/page.tsx` (removing the duplicate lower Section 03 and renumbering subsequent sections); enriched `/schedule` and `/important-dates` with cross-page hyperlinks; removed duplicate `Delegate Sign In` button in `frontend/src/app/submission/page.tsx`; added Transit Distances & Secretariat Helpdesk hours to `frontend/src/app/venue/page.tsx`; wired `frontend/src/app/contact/page.tsx` to `POST /api/admin/email/inquiries` + updated `EmailController.createInquiry` to save to `delegate_inquiries` and dispatch admin alert + sender ack emails; added `Official Inquiries` (`/admin/email?tab=inbox`) link in `AdminSidebar.tsx`.
  4. Added `Refresh Database` (`RefreshCw`) buttons and KPI summary strips to `frontend/src/app/admin/page.tsx`, `frontend/src/app/admin/submissions/page.tsx`, and `frontend/src/app/admin/registrations/page.tsx`.
  5. Added `allowed_routes_json` column (`schema_version: 5`) in `backend/src/db/databasePg.ts`, consolidated primary `SUPER_ADMIN` seeding in `backend/src/db/seedPg.ts`, added `'staff_admin_created'` email template in `backend/src/services/mail.service.ts` (keeping raw passwords out of `email_logs`), implemented `listStaff`, `createStaff`, `updateStaff`, `deleteStaff`, and `updateSuperCredentials` in `backend/src/controllers/auth.controller.ts` & `backend/src/routes/auth.routes.ts` (`SUPER_ADMIN`-only), and updated `AdminAuthProvider.tsx` & `frontend/src/app/admin/staff/page.tsx` to read/write staff admins directly in PostgreSQL.
- **Files Modified / Created:**
  - `backend/src/db/databasePg.ts`, `backend/src/db/seedPg.ts`, `backend/src/services/mail.service.ts`
  - `backend/src/controllers/auth.controller.ts`, `backend/src/routes/auth.routes.ts`, `backend/src/controllers/volunteers.controller.ts`, `backend/src/controllers/email.controller.ts`
  - `frontend/src/types/index.ts`, `frontend/src/context/AdminAuthProvider.tsx`, `frontend/src/components/admin/AdminSidebar.tsx`
  - `frontend/src/app/participant/page.tsx`, `frontend/src/app/volunteers/page.tsx`, `frontend/src/app/page.tsx`, `frontend/src/app/schedule/page.tsx`, `frontend/src/app/important-dates/page.tsx`, `frontend/src/app/submission/page.tsx`, `frontend/src/app/venue/page.tsx`, `frontend/src/app/contact/page.tsx`
  - `frontend/src/app/admin/page.tsx`, `frontend/src/app/admin/submissions/page.tsx`, `frontend/src/app/admin/registrations/page.tsx`, `frontend/src/app/admin/email/page.tsx`, `frontend/src/app/admin/staff/page.tsx`, `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `85/85` static pages) exited with code `0`.
  3. Isolated `test_etims` schema E2E verification (`scratch/verify_updates.js`) passed (`exit code 0`): Volunteer `helpdeskSearch` returned safe Food Pass/Hostel status without PII; Official Inquiry saved to `delegate_inquiries` and sent SMTP alert + ack; PostgreSQL Staff Admin creation emailed credentials via `staff_admin_created` (without storing password in `email_logs`), `staffLogin` returned DB `allowedRoutes`, and `updateSuperCredentials` preserved a single canonical `SUPER_ADMIN` row, then dropped `test_etims`.

### 2026-12-22 — Unified Admin Participant Tracker, Automated Lifecycle Emails, Photo on Pass & Track Paper Status Redesign
- **Problem Identified:**
  1. `/admin/delegates` only showed basic payment status and lacked paper counts, paper review statuses, direct links to verify submitted papers/payments or view ID cards, while sidebar/tabs still labeled the payment page "Registrations & PhonePe".
  2. Lifecycle emails needed complete coverage: registration completion confirmation, BOTH official Invoice Receipt PDF + Participant Pass PDF attached on payment verification, distinct paid vs. fee-pending warnings on paper submission, and decision updates on paper review.
  3. The Participant Pass (on `/participant/fees` and downloaded PDF) lacked the participant's portrait photo (with initials fallback), and `/papers/status` needed a clearer, richer paper review tracker.
- **Fix Implemented:**
  1. Expanded `DelegatesController.listDelegates` (`backend/src/controllers/delegates.controller.ts`) with `passIssued`, `paymentStatus`, `transactionId`, `receiptNumber`, `paperCount`, and `papers[]`; redesigned `frontend/src/app/admin/delegates/page.tsx` with interactive KPI filters, 1-click jump to `/admin/submissions?paperId=...` and `/admin/registrations?search=...&open=1`, and `ID Card` jump; updated deep-link auto-open support in `admin/submissions/page.tsx`, `admin/registrations/page.tsx`, and `admin/id-cards/page.tsx`, and renamed menu labels to `Registrations & Payments` in `AdminSidebar.tsx`, `AdminTabs.tsx`, and `admin/staff/page.tsx`.
  2. Added registration completion email trigger in `delegates.controller.ts`, created `backend/src/utils/passPdf.ts` and attached both Pass PDF + Invoice Receipt PDF in `payments.controller.ts`, and added paid/unpaid fee branching in `papers.controller.ts` + `mail.service.ts`.
  3. Added optional portrait photo + initials fallback to `frontend/src/utils/passPdf.ts`, `frontend/src/app/participant/fees/page.tsx`, and `frontend/src/app/participant/page.tsx`, and rebuilt `frontend/src/app/papers/status/page.tsx`.
- **Files Modified / Created:**
  - `backend/src/utils/passPdf.ts` (new), `backend/src/controllers/delegates.controller.ts`, `backend/src/controllers/payments.controller.ts`, `backend/src/controllers/papers.controller.ts`, `backend/src/services/mail.service.ts`
  - `frontend/src/app/admin/delegates/page.tsx`, `frontend/src/app/admin/submissions/page.tsx`, `frontend/src/app/admin/registrations/page.tsx`, `frontend/src/app/admin/id-cards/page.tsx`, `frontend/src/app/admin/staff/page.tsx`
  - `frontend/src/components/admin/AdminSidebar.tsx`, `frontend/src/components/admin/AdminTabs.tsx`
  - `frontend/src/utils/passPdf.ts`, `frontend/src/app/participant/fees/page.tsx`, `frontend/src/app/participant/page.tsx`, `frontend/src/app/papers/status/page.tsx`, `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `85/85` static pages) exited with code `0`.
  3. Isolated `test_etims` schema E2E test (`scratch/test_delegates_mail_lifecycle.js`) passed (`ALL_LIFECYCLE_TESTS_PASSED`: `registration_success`, unpaid vs. paid `paper_submitted`, `payment_approved` with both Receipt + Pass PDF attachments, `ACCEPTED` review mail, and unified `GET /api/delegates` fields), then dropped `test_etims`.

### 2026-12-22 — Food Pass ID Card Badge (Default YES) & Admin Hostel Accommodation Allotment Module
- **Problem Identified:**
  1. Relying strictly on a Meal QR scanner can cause operational friction at food counters; ID cards and passes needed a built-in visual Food Icon (`YES` / `NO`) badge, with Food preference defaulting to **Yes**.
  2. There was no Admin module listing participants who requested Hostel Accommodation so Admin could either approve & allot a specific Hostel / Ward, Room Number, and From–To stay dates (with automatic email) or send a clear "Not Allotted" message.
- **Fix Implemented:**
  1. Updated `backend/src/controllers/delegates.controller.ts` so `mealNeeded` defaults to `true` (Yes) and `mealPreference` defaults to `Vegetarian`; added Food Icon & `FOOD PASS: YES / NO` visual badges to `frontend/src/utils/idCardPdf.ts`, `frontend/src/app/admin/id-cards/page.tsx`, `frontend/src/utils/passPdf.ts`, and `frontend/src/app/participant/page.tsx`.
  2. Added `GET /api/delegates/accommodation` and `POST /api/delegates/:id/accommodation` in `backend/src/controllers/delegates.controller.ts` + `backend/src/routes/delegates.routes.ts`, plus `'accommodation_approved'` & `'accommodation_not_allotted'` templates in `backend/src/services/mail.service.ts`.
  3. Created `frontend/src/app/admin/accommodation/page.tsx` and linked it in `AdminSidebar.tsx`, `AdminTabs.tsx`, `roles.ts`, and `admin/staff/page.tsx`, plus displayed allotment / not-allotted status on `/participant`, `/participant/status`, and `/participant/profile`.
- **Files Modified / Created:**
  - `backend/src/controllers/delegates.controller.ts`, `backend/src/routes/delegates.routes.ts`, `backend/src/services/mail.service.ts`
  - `frontend/src/types/index.ts`, `frontend/src/utils/idCardPdf.ts`, `frontend/src/utils/passPdf.ts`
  - `frontend/src/app/admin/id-cards/page.tsx`, `frontend/src/app/admin/accommodation/page.tsx`, `frontend/src/app/admin/staff/page.tsx`
  - `frontend/src/components/admin/AdminSidebar.tsx`, `frontend/src/components/admin/AdminTabs.tsx`, `frontend/src/config/roles.ts`
  - `frontend/src/app/participant/page.tsx`, `frontend/src/app/participant/status/page.tsx`, `frontend/src/app/participant/profile/page.tsx`, `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `85/85` static pages) exited with code `0`.
  3. Isolated `test_etims` schema E2E test (`scratch/test_food_and_accommodation.js`) passed (`ALL_ACCOMMODATION_AND_FOOD_TESTS_PASSED`: default `mealNeeded: true`, RBAC `403`, approved Hostel/Ward + Room + From–To dates emailed & logged `SENT`, `NOT_ALLOTTED` message emailed & logged `SENT`), then dropped `test_etims`.

### 2026-12-22 — Admin-Editable Registration Form, Hostel Availability, Meal Yes/No Preference & Optional Meal QR System
- **Problem Identified:**
  1. Registration categories, sentences, headings, dropdown options, and field required/optional rules were hardcoded in `frontend/src/app/participant/register/page.tsx` with no Admin editor or way to add custom fields.
  2. Hostel accommodation lacked an Admin Available / Not Available toggle and concise explanation notice; Meal Preference lacked a Yes / No prompt to prevent food wastage, Admin-editable food menu options, and an optional Admin-controlled Meal QR pass & scanner.
- **Fix Implemented:**
  1. Created `frontend/src/data/registrationFormData.ts` (`RegistrationFormConfig`, `DEFAULT_REGISTRATION_FORM_CONFIG`, `mergeRegistrationFormConfig`) and built `/admin/registration-form` (`frontend/src/app/admin/registration-form/page.tsx`) wired into `AdminSidebar.tsx`, `AdminTabs.tsx`, `roles.ts`, and `admin/staff/page.tsx`, saving to `site_settings` (`registration_form_config`).
  2. Wired `frontend/src/app/participant/register/page.tsx` and `frontend/src/app/participant/profile/page.tsx` to load `registration_form_config`, honor per-field `visible` & `required` flags, support Admin-added `customFields`, render dynamic category cards & sentences, enforce Hostel `available` state + short notes, and collect Meal Yes/No (`mealNeeded`) + Food Menu choice (`mealPreference`).
  3. Added `meal_logs` table (bumped `schema_version` to `4`) in `backend/src/db/databasePg.ts`, `mealNeeded`/`customFields` mapping in `backend/src/controllers/delegates.controller.ts`, and `scanMealQr` / `getMealStats` in `backend/src/controllers/checkin.controller.ts` + `backend/src/routes/checkin.routes.ts`.
  4. Rendered conditional Meal QR Pass on `frontend/src/app/participant/page.tsx`, and added Meal QR Mode + slot selector to `frontend/src/components/volunteers/QrScannerWidget.tsx`, `frontend/src/services/checkin.service.ts`, and `frontend/src/app/admin/scan/page.tsx`.
- **Files Modified / Created:**
  - `backend/src/db/databasePg.ts`, `backend/src/controllers/checkin.controller.ts`, `backend/src/routes/checkin.routes.ts`, `backend/src/controllers/delegates.controller.ts`
  - `frontend/src/types/index.ts`, `frontend/src/data/registrationFormData.ts`, `frontend/src/config/roles.ts`
  - `frontend/src/components/admin/AdminSidebar.tsx`, `frontend/src/components/admin/AdminTabs.tsx`, `frontend/src/app/admin/staff/page.tsx`, `frontend/src/app/admin/registration-form/page.tsx`
  - `frontend/src/app/participant/register/page.tsx`, `frontend/src/app/participant/profile/page.tsx`, `frontend/src/app/participant/page.tsx`
  - `frontend/src/components/volunteers/QrScannerWidget.tsx`, `frontend/src/services/checkin.service.ts`, `frontend/src/app/admin/scan/page.tsx`, `PROGRESS.md`, `PROCESS.md`
- **Verification & Test Steps:**
  1. `cd backend; npm run build` (`npx tsc`) exited with code `0`.
  2. `cd frontend; npm run build` (`next build`, `84/84` static pages) exited with code `0`.
  3. Isolated `test_etims` schema E2E test (`scratch/test_reg_meal.js`) passed (`ALL_E2E_TESTS_PASSED`: config save/public fetch, `mealNeeded` + `customFields` persistence, `403 DISABLED` when Meal QR off, `400 OPTED_OUT` when opted out, `200 SERVED` + `200 DUPLICATE` guard, and `mealStatsCount: 1`), then dropped `test_etims`.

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
