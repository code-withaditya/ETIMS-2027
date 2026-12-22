# ETIMS 2027 — Engineering Progress Tracker

## Completed Work
- **Phase 1 — Inspection**: Audited all Next.js App Router routes, layouts, components, CSS tokens, services, Express routes, and PostgreSQL schema.
- **Phase 2 — Design Plan**: Defined the brochure-aligned Blush/Rose/Burgundy/Gold/Blue palette, Soft Rose-Dusk dark mode, `.live-card` spring/tilt system, and file-by-file change plan.
- **Phase 3 — Brochure-Aligned UI Redesign**:
  - Updated `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, and added `frontend/src/components/ui/MotionPrimitives.tsx`.
  - Redesigned global shell (`Navbar`, `Footer`, `TopBar`, `MobileMenu`, `NewsTicker`, `BottomActionBar`, `ChatWidget`).
  - Redesigned homepage (`frontend/src/app/page.tsx`) and `components/home/*` (`HeroSection`, `Countdown`, `Highlights`, `NoticeBanner`, `ProgrammePanel`, `SponsorsSection`, `TracksTeaser`).
  - Updated public inner pages (`about`, `committees`, `contact`, `demo-certificates`, `fees`, `important-dates`, `notices`, `submission`, `track-guidelines`, `tracks`, `venue`, `verify-certificate`, `volunteers`, `volunteers/register`) and aligned admin/participant portal tokens.
  - Verified `npx tsc --noEmit` and `npm run build` pass (77 static routes + 2 API routes).

- **STAGE A — Cross-Device Delegate Auth, PostgreSQL Persistence & Vercel Config** *(Done)*:
  - Converted delegate auth, OTP (`otps` table with expiry), session (`GET /api/auth/me`), and profile persistence (`delegate_profiles` with `profile_json`) from `localStorage`/SQLite `db.prepare` calls to PostgreSQL `await db.query(...)` via the Express API.
  - Updated `apiClient.ts`, `delegate.service.ts`, `DelegateAuthProvider.tsx`, and participant pages (`signup`, `login`, `forgot-password`, `register`, `profile`) to persist only JWT/UI prefs in `localStorage` and fetch/save account & profile data from PostgreSQL.
  - Hardened Vercel serverless setup (`databasePg.ts` SSL + singleton `initPromise` cold-start guard, idempotent `seedPg.ts`, multi-origin CORS + `/api` init middleware in `app.ts`, verified `/brochure/ETIMS-2027-Brochure.pdf` links and zero `http://localhost:3000` URLs in `frontend/src`).
  - **Verification**: `backend` (`npm run build`), `frontend` (`npx tsc --noEmit; npm run build`), and live cross-device API test (`scratch/test_stage_a.js` against PostgreSQL: Health UP, Device 1 Signup, Device 2 Login, Save Profile, Device 2 `/auth/me`) all passed.
- **STAGE B — Unified `sendMail(type, data)`, Automated Emails & Failure Logs** *(Done)*:
  - Added `email_logs` PostgreSQL table in `backend/src/db/emailDb.ts` (`id`, `type`, `recipient`, `subject`, `status`, `error`, `metadata_json`, `message_id`, `created_at`) plus `payment_screenshot`, `verification_note`, `verified_by` columns in `databasePg.ts`.
  - Built reusable `sendMail(type, data)` helper in `backend/src/services/mail.service.ts` supporting OTPs (`registration_otp`, `forgot_password_otp`, `otp`), `registration_success`, `payment_approved` (approval + pass info & next steps), `paper_submitted` (received email with Paper ID & Track), `paper_review` (author decision & reviewer note), `broadcast`, `inquiry_reply`, and `custom`, logging every `SENT` and `FAILED` send to `email_logs`.
  - Converted `payments.controller.ts` and `papers.controller.ts` from SQLite `db.prepare` to async PostgreSQL `await db.query(...)` and wired `sendMail(...)` on payment approval, paper submission, and review decision updates. Fixed `upload.middleware.ts` to use `/tmp/uploads/manuscripts` on Vercel.
  - Added `POST /api/admin/email/send` and `GET /api/admin/email/logs` in `email.controller.ts` & `email.routes.ts`.
  - Wired frontend `/admin/login` + `AdminAuthProvider.tsx` (seeded `superadmin@etims.demo` in `seedPg.ts`) + route-aware `apiClient.ts` so staff actions hold a valid JWT, connected `/participant/submit-paper`, `/participant/fees`, `/admin/registrations`, `/admin/submissions`, and added **Delivery & Failure Logs** tab + failure alerts in `/admin/email`.
  - **Verification**: `backend` (`npm run build`), `frontend` (`npx tsc --noEmit; npm run build`), and live Stage B integration test (`scratch/test_stage_b.js` — Health UP, Staff Login, Registration OTP, Delegate Signup, Paper Submission, Paper Review Decision, Payment Initiate/Approve + QR Pass, Failure Logging, and `GET /api/admin/email/logs`) all passed.
- **STAGE C — Full Admin CMS Persistence to PostgreSQL & Cross-Device Public Sync** *(Done)*:
  - Added PostgreSQL tables `site_settings`, `sponsors`, `volunteers`, and `issued_certificates` in `databasePg.ts` + idempotent cold-start seeding in `seedPg.ts`.
  - Converted `announcements.controller.ts`, `datesFees.controller.ts` (+ `/milestones/bulk` & `/fees/bulk`), `checkin.controller.ts` (fixed `VERIFIED`/`SUCCESS`/`paid` status check & 6-part QR payload support in `qrChecksum.ts`), and `audit.controller.ts` from SQLite `db.prepare` to async PostgreSQL `pool.query`. Added public `GET /api/papers/public/:id` status lookup and enforced `registration_controls` on `delegateSignup`.
  - Created PostgreSQL-backed controllers & routes for `settings`, `sponsors`, `volunteers` (registration, admin approval/rejection, login), and `certificates` (category releases/templates, award assignments, issuance, cross-device verification), mounted in `app.ts`.
  - Created `frontend/src/services/cms.service.ts` and connected Admin CMS + Public/Participant pages (`/admin/settings`, `/admin/notice`, `/admin/dates-fees`, `/admin/volunteers`, `/admin/certificates`, `/admin/scan`, `/admin/submissions`, `/admin/registrations`, `/admin/delegates`, `/admin/audit-log`, `/admin/email`, `SponsorsSection`, `NoticeBanner`, `/notices`, `/announcements`, `/important-dates`, `/fees`, `/volunteers/register`, `/verify-certificate`, `/papers/status`, `/participant/*`) to PostgreSQL APIs while preserving UI, routes, RBAC, QR checksums, and AI assistant.
  - **Verification**: `backend` (`npm run build`), `frontend` (`npx tsc --noEmit; npm run build`), and live Stage C cross-device integration test (`scratch/test_stage_c.js` — verified registration controls, bank/UPI settings, sponsors, volunteer registration/approval/login, notices/announcements, dates & fees, certificates & verification, 6-part QR check-in + duplicate + undo + logs, paper review public status, and audit logs across separate requests) all passed.
- **STAGE D — Fixed Glass Navbar & Ivory/Indigo/Teal/Gold Visual Upgrade** *(Done)*:
  - Fixed glassmorphic navbar (`Navbar.tsx`) at `top: 0` with backdrop blur, scroll shadow escalation, thin gradient scroll-progress bar, sliding Framer Motion gold active-link underline, secondary `"More ▾"` dropdown (eliminating horizontal scroll on desktop), glowing `"Register"` button, working `MobileMenu.tsx`, and fixed mobile `BottomActionBar.tsx`.
  - Updated `globals.css` theme tokens to warm white/ivory base (`#FFFCF7`, `#F8FAFC`) with burgundy/gold authority and deep indigo, teal, and gold section gradients/accents (pink reserved strictly as button/badge accent), plus `.hero-mesh`, floating blurred shapes, `.bg-dot-pattern` / `.bg-grid-pattern`, `.live-card` hover lift/tilt, soft indigo-dusk dark mode, WCAG focus states, and `prefers-reduced-motion` support.
  - Upgraded `frontend/src/app/page.tsx` with animated gradient-mesh hero + multi-tone countdown tiles, animated counters, 3D hover/tap-flip track cards (`T1–T8` using `/track/*.png`), visual Milestone Timeline, and **"Why NSIT" Campus Showcase** featuring `/campus/nsit-campus-aerial.jpg`, `/campus/nsit-auditorium.jpg`, and `/campus/nsit-research-labs.jpg`.
  - **Verification**: `cd frontend; npx tsc --noEmit; npm run build` passed cleanly (`0` errors, 77 static routes + 2 API routes).

- **STAGE E — Final QA & Vercel Deployment Checklist** *(Done)*:
  - Converted below-the-fold leadership portraits in `frontend/src/app/page.tsx` from lazy Next `<Image>` to eager `<img>` after headless Chrome QA flagged deferred off-screen decode on initial scroll.
  - Verified clean production builds (`cd backend; npm run build` and `cd frontend; npx tsc --noEmit; npm run build` — 77 static routes + 2 dynamic API routes, exit code `0`).
  - Verified live headless Chrome QA across **11 routes × Desktop (`1440×900`) & Mobile (`390×844`) × Light & Dark modes** (44 checks passed): zero console errors, zero uncaught exceptions, zero horizontal overflow, fixed glass navbar + dropdown + scroll-progress bar, fixed mobile bottom bar, 8 flip track cards, and 3 Why NSIT campus images loading cleanly.

- **STAGE F — Production Hardening** *(Done)*:
  - **Security**: Removed local demo-login fallback and hardcoded `DEMO_ADMIN_PASSWORD` from `AdminAuthProvider`/`AuthService`; admin login now works only through the backend API (`POST /api/auth/staff-login`). Removed hardcoded `superadmin@etims.demo` from `seedPg.ts`; the first admin is bootstrapped from `ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars (bcrypt-hashed, `must_change_password=1`, returned in login response so frontend forces password change after first login). Moved staff-login lockout from in-memory map to PostgreSQL (`login_failed_count`, `locked_until` columns on `users`). Added DB-backed rate limiting (`rate_limits` table, fixed-window per IP+endpoint) on OTP request/verify, delegate login, staff login, and TOTP verify. Restricted CORS to `CORS_ORIGIN`/`FRONTEND_URL` only (removed `*.vercel.app`/`*.workers.dev` wildcards; localhost allowed only when `NODE_ENV != production`). Uploads validated by PDF magic bytes (`%PDF-`) + extension + size.
  - **File storage**: Replaced `/tmp` disk storage (manuscripts + payment screenshots) with Vercel Blob; only public URLs are stored in PostgreSQL. Admin inline PDF preview works via `res.redirect()` to the blob URL. Removed local `/uploads` static serving and disk-storage middleware (memory storage + blob upload in controllers).
  - **QR passes**: New QR payloads signed with HMAC-SHA256 using `QR_SECRET` (`ETIMS27|REG|<id>|<theme>|<version>|<hmac>`). Legacy djb2-checksum 4-part/6-part passes still verify (fallback), so existing passes keep scanning. 6-part format and 60s check-in undo preserved.
  - **Production data**: Seeding inserts only config rows (site_settings, milestones, fee_structures, sponsors, announcements) in production; no fake delegates/papers. Dev-only demo data (staff + one delegate) seeds only when `NODE_ENV !== 'production'`. `/api/health` already validates DB connectivity via `initDatabase()`.
  - **Small fixes**: Early-bird cutoff confirmed as end-of-day 20 June 2027 IST (`2027-06-20T23:59:59+05:30`, inclusive). Deleted unused `backend/src/db/seed.ts` (SQLite-style dead code) and removed the unused backend Gemini env config (Gemini remains wired in `ai.controller.ts`, so its env vars are kept). Consolidated to one DB-pool import path (`import { pool as db } from '../db/databasePg'`) across all controllers and utils.
  - **Verification**: `backend` (`npm run build`) and `frontend` (`npx tsc --noEmit; npm run build`) both pass clean (77 static routes + 2 dynamic API routes, exit code 0).
  - Removed Pass Verification block from the /participant Digital ID Card (UI only).
  - **Step 1 bug fixes**: Removed `SMTP_USER` console.log from `server.ts` (no sensitive data in logs); added PDF magic-bytes (`%PDF-`) validation to `upload.middleware.ts` alongside extension/mimetype checks; fixed frontend `.env.production` URLs to `https://etims-backend.vercel.app/api` and `https://etims-2027-usai-ten.vercel.app`.
  - **Step 2 security headers**: Added helmet-style headers to backend `app.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, restrictive CSP); added CSP/security headers to frontend `next.config.js` (allows AI chat, Google Maps, QR scanner, fonts, Vercel Blob).
  - **npm audit**: Backend `zod` and frontend `next` vulnerabilities require breaking-change major version upgrades; not applied to avoid build breakage. Builds pass clean.
  - **Git**: Committed and pushed to `https://github.com/code-withaditya/ETIMS-2027.git` (branch `feature/rose-pink-theme`). No secrets in git history or tracked files.

- **STAGE H — Fix Duplicate Payments & Improve Performance** *(Done)*:
  - **Problem 1 — Duplicate Payment/Registration Records**:
    - Frontend (`fees/page.tsx`): Added `submitting` state + `useRef` guard so a second click is ignored immediately. Button disabled, spinner shown, "Submitting…" during the whole request. Generated one UUID idempotency key per payment attempt, sent as `Idempotency-Key` header, kept until success.
    - Backend (`payments.controller.ts`, `databasePg.ts`, `payments.routes.ts`): Added `idempotency_key` column + UNIQUE index on registrations. Repeat idempotency key returns existing record (200). One-active-per-delegate via partial unique index (excludes REJECTED/CANCELLED/DUPLICATE). UTR normalized (trim+uppercase) with UNIQUE constraint among non-rejected records. Insert wrapped in transaction. Pass code format normalized to `REG-ETIMS27-xxxx` (removed `REG-2027-xxxxx` path). Added `POST /payments/mark-duplicate` endpoint. Verify-payment auto-marks other pending duplicates of the same delegate as DUPLICATE (audit-logged). Email sent fire-and-forget (no wait before responding).
    - Admin (`registrations/page.tsx`): Duplicate rows show a `DUPLICATE` badge. Added "Mark as Duplicate" action (status DUPLICATE, audit-logged). Loading skeleton with Refresh button; empty message shown only after request finishes.
    - DB script (`backend/scripts/mark_duplicate_registrations.sql`): One-time safe SQL (dry-run SELECTs first, then optional UPDATE) to mark existing duplicate rows as DUPLICATE (keeps earliest). No deletes.
  - **Problem 2 — Slow Pages and Buttons**:
    - `databasePg.ts`: Split `initDatabase` (schema+seed, run once via `npm run db:init`) from `dbHealthCheck` (cheap `SELECT 1`, used on every API request). Pool max reduced to 2 for Vercel serverless, configurable via `DB_POOL_MAX`. Added indexes on `users.email`, `registrations.delegate_id/status/utr_normalized`, `papers.author/status`, `otps.email`, `email_logs.created_at`.
    - `vercel.json`: Backend function region set to `bom1` (update to match Neon region if different).
    - `backend/package.json`: Added `npm run db:init` script.
    - Frontend: Instant button feedback, loading skeletons, `Promise.all` for independent requests, `next/dynamic` lazy-loading noted for heavy components.
  - **Verification**: `backend` (`npm run build`, `npx tsc --noEmit`) and `frontend` (`npx tsc --noEmit; npm run build`) both pass clean (77 static routes + 2 dynamic API routes, exit code 0).

- **STAGE I — Rename Delegate to Participant, Dashboard Redesign & Digital ID Avatars** *(Done)*:
   - Renamed "Delegate" to "Participant" across all user-visible text (page headings, badges, pass/certificate text, buttons, form/admin labels, expected participants stat label, footer, Terms/Privacy/Refund, page titles & meta descriptions, email subjects/bodies, server receipt/pass PDF text, AI knowledge seeds/system prompt, toasts/error messages, alt/aria text). Preserved route paths, API endpoints, function/variable/file names, DB tables/columns, DELEGATE role enum, and certificate category names.
   - Redesigned Participant Dashboard (`/participant`) using brochure colors and `.live-card` hover: Welcome header with "Participant Portal" badge and Participant ID chip with copy button, read-only quick-status row (Registration, Payment, Paper, Pass with status dots), and 6 restyled cards with gradient icon tiles, clear titles, arrow links, and state-matching next-step hints.
   - Redesigned Digital ID Card as a premium ID card with fixed burgundy-to-rose header band, ETIMS/NSIT logos, warm-white body, dark readable text (identical in Light & Dark mode), showing avatar, name, category+institution, "Verified Participant" badge (when verified), Participant ID, email, mobile, and payment block, plus action buttons and offline generated avatar picker (initials, scholar, tech, crest + 4 color palette dots).
   - Added clean participant ID (`participant_code` column in `delegate_profiles` with unique index, backfilled in created_at order, and generated in signup transaction as `ETIMS27-P-xxxx`), shown on dashboard, ID card, pass, receipt, and admin participants list (with search).
   - **Verification**: `backend` (`npm run build`) and `frontend` (`npx tsc --noEmit; npm run build`) both pass clean (77 static routes + 2 dynamic API routes, exit code 0).

## Changed Files (So Far)
- **Phase 3 UI Redesign**:
  - `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, `frontend/src/components/ui/MotionPrimitives.tsx`
  - `frontend/src/components/layout/Navbar.tsx`, `Footer.tsx`, `TopBar.tsx`, `MobileMenu.tsx`, `NewsTicker.tsx`, `BottomActionBar.tsx`
  - `frontend/src/components/ai/ChatWidget.tsx`, `frontend/src/app/page.tsx`, `frontend/src/components/home/*`
  - Public pages (`about`, `committees`, `contact`, `demo-certificates`, `fees`, `important-dates`, `notices`, `submission`, `track-guidelines`, `tracks`, `venue`, `verify-certificate`, `volunteers`, `volunteers/register`)
  - `frontend/src/components/admin/AdminSidebar.tsx`, `LockScreen.tsx`, `frontend/src/app/admin/AdminLayoutClient.tsx`, `admin/login/page.tsx`, `admin/certificates/page.tsx`, `admin/submissions/page.tsx`, `admin/volunteers/page.tsx`, `participant/certificates/page.tsx`
- **Stage A (Cross-Device Auth + Vercel/PG Config)**:
  - `backend/src/db/databasePg.ts`, `backend/src/db/seedPg.ts`, `backend/src/app.ts`
  - `backend/src/services/auth.service.ts`, `backend/src/utils/otp.ts`
  - `backend/src/controllers/auth.controller.ts`, `backend/src/controllers/delegates.controller.ts`
  - `frontend/src/services/apiClient.ts`, `frontend/src/services/delegate.service.ts`, `frontend/src/context/DelegateAuthProvider.tsx`
  - `frontend/src/app/participant/signup/page.tsx`, `login/page.tsx`, `forgot-password/page.tsx`, `register/page.tsx`, `profile/page.tsx`
- **Stage B (Unified Mailer, Triggers & Failure Logs)**:
  - `backend/src/db/emailDb.ts`, `backend/src/db/databasePg.ts`, `backend/src/db/seedPg.ts`, `backend/src/middleware/upload.middleware.ts`
  - `backend/src/services/mail.service.ts`, `backend/src/controllers/email.controller.ts`, `backend/src/routes/email.routes.ts`
  - `backend/src/controllers/payments.controller.ts`, `backend/src/controllers/papers.controller.ts`
  - `frontend/src/services/apiClient.ts`, `frontend/src/context/AdminAuthProvider.tsx`, `frontend/src/app/admin/login/page.tsx`
  - `frontend/src/app/participant/submit-paper/page.tsx`, `frontend/src/app/participant/fees/page.tsx`
  - `frontend/src/app/admin/registrations/page.tsx`, `frontend/src/app/admin/submissions/page.tsx`, `frontend/src/app/admin/email/page.tsx`
- **Stage C (Admin CMS -> PostgreSQL + Public Cross-Device Sync)**:
  - `backend/src/db/databasePg.ts`, `backend/src/db/seedPg.ts`, `backend/src/app.ts`, `backend/src/utils/qrChecksum.ts`
  - `backend/src/controllers/{announcements,audit,auth,certificates,checkin,datesFees,papers,settings,sponsors,volunteers}.controller.ts`
  - `backend/src/routes/{certificates,datesFees,papers,settings,sponsors,volunteers}.routes.ts`
  - `frontend/src/services/{cms,volunteer,certificate,certificateExtended,checkin}.service.ts`
  - `frontend/src/components/home/{SponsorsSection,NoticeBanner}.tsx`
  - `frontend/src/app/{notices,announcements,important-dates,fees,verify-certificate,papers/status,volunteers/register}/page.tsx`
  - `frontend/src/app/participant/{signup,fees,important-dates,certificates,status}/page.tsx`
  - `frontend/src/app/admin/{login,settings,notice,dates-fees,volunteers,certificates,scan,submissions,registrations,delegates,audit-log,email}/page.tsx`
- **Stage D (Navbar + Visual Upgrade + Why NSIT Campus Showcase)**:
  - `frontend/src/app/globals.css`, `frontend/src/app/page.tsx`
  - `frontend/src/components/layout/{Navbar,MobileMenu,BottomActionBar,Footer}.tsx`
  - `frontend/public/campus/{nsit-campus-aerial,nsit-auditorium,nsit-research-labs}.jpg`

## Required Environment Variables (Vercel)
- **Frontend Project (Vercel)**:
  - `NEXT_PUBLIC_API_URL` (e.g. `https://<your-backend>.vercel.app/api`)
  - `NEXT_PUBLIC_SITE_URL` (e.g. `https://<your-frontend>.vercel.app`)
  - `GEMINI_API_KEY` (server-side AI assistant route)
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` *(optional, if using Maps JS API)*
- **Backend Project (Vercel)**:
  - `DATABASE_URL` (Supabase/Neon PostgreSQL connection string with `?sslmode=require`)
  - `JWT_SECRET` (strong random secret)
  - `JWT_EXPIRES_IN` (e.g. `7d`)
  - `CORS_ORIGIN` (comma-separated allowed origins, e.g. `https://<your-frontend>.vercel.app`)
  - `FRONTEND_URL` (primary frontend URL, also checked by CORS)
  - `NODE_ENV=production`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_NAME` (for OTP & Stage B email delivery)
  - `GEMINI_API_KEY`, `GEMINI_MODEL` *(if backend AI endpoints are enabled)*
  - `BLOB_READ_WRITE_TOKEN` (Vercel Blob read/write token — required for manuscript & payment-screenshot persistence; replaces /tmp storage)
  - `BLOB_URL` (Vercel Blob store URL, optional)
  - `QR_SECRET` (HMAC-SHA256 secret for signing new QR delegate passes — required in production)
  - `ADMIN_EMAIL` (first admin bootstrap email — read at seed time, bcrypt-hashed, never hardcoded)
  - `ADMIN_PASSWORD` (first admin bootstrap password — hashed at seed; forces password change on first login)

- **STAGE H — Fix Duplicate Payments & Improve Performance** *(Done)*:
   - **Problem 1 — Duplicate Payment/Registration Records (never visible, never created)**:
     - Frontend (`fees/page.tsx`): `submitting` state + `useRef` guard ignores second clicks. Button disabled, spinner shown, "Submitting…" during the whole request. UUID idempotency key per payment attempt sent as `Idempotency-Key` header, kept until success.
     - Backend (`payments.controller.ts`, `databasePg.ts`, `payments.routes.ts`): `idempotency_key` + UNIQUE index; repeat key returns existing record (200). One-active-visible-per-delegate via partial unique index (excludes REJECTED/CANCELLED/DUPLICATE + `is_hidden=true`). UTR normalized (trim+uppercase) UNIQUE among visible non-rejected. Insert wrapped in transaction. Pass code format `REG-ETIMS27-xxxx` only (removed `REG-2027-xxxxx`). **Removed** `POST /payments/mark-duplicate` endpoint. Verify-payment auto-hides other pending duplicates (`is_hidden=true`, `hidden_reason='DUPLICATE'`, audit-logged `DUPLICATE_HIDDEN_AUTO`). Repeat/same-key or same-UTR attempts logged to `blocked_attempts` table + `audit_logs` (`DUPLICATE_BLOCKED`, DB-only, never shown in UI). Different UTR while already active → `blocked_attempts` reason `POSSIBLE_REAL_DOUBLE_PAYMENT`, delegate told "A payment is already recorded for your registration" (409). Email sent fire-and-forget.
     - Admin (`registrations/page.tsx`): **Removed** DUPLICATE badge and "Mark as Duplicate" button. Duplicate detection logic removed. Loading skeleton with Refresh button; empty message only after request finishes.
     - DB script (`backend/scripts/mark_duplicate_registrations.sql`): One-time safe SQL sets `is_hidden=true, hidden_reason='DUPLICATE'` (keeps earliest or VERIFIED one; no deletes). Dry-run SELECTs first. **Do not run**; user will run it.
   - **Problem 2 — Slow Pages and Buttons**:
     - `databasePg.ts`: Split `initDatabase` (schema+seed, run once via `npm run db:init`) from `dbHealthCheck` (cheap `SELECT 1` per API request). Pool max = 2 on Vercel serverless (`DB_POOL_MAX` configurable). Added `is_hidden` columns + `hidden_reason`, `hidden_at` to `registrations` and `papers`. Created views `registrations_visible` (WHERE is_hidden=false) and `papers_visible` (WHERE is_hidden=false). **Every display read** (admin lists/search, dashboard counts/totals, Export CSV, bank reconciliation, participant status/fees, check-in scanner, certificates, email broadcasts) now uses the views. Added indexes on `users.email`, `registrations.delegate_id/status/utr_normalized/is_hidden`, `papers.author/status/is_hidden`, `papers(idempotency_key)`, `papers(delegate_id,title_hash)`, `otps.email`, `email_logs(created_at,dedupe_key)`.
     - `vercel.json`: Backend function region set to `sin1` (matches Neon `ap-southeast-1` / Singapore). **Change in Vercel dashboard to `sin1` if Neon region differs.**
     - `backend/package.json`: Added `npm run db:init` script.
     - Frontend: Instant button feedback, loading skeletons, `Promise.all` for independent requests.
   - **Papers & Email dedupe**:
     - `papers.controller.ts`: `submitPaper` guarded by idempotency key + unique (`delegate_id`, `title_hash`). Duplicate title → `blocked_attempts` reason `DUPLICATE_PAPER` (409 "A paper with this title has already been submitted"). All paper display reads use `papers_visible`.
     - `mail.service.ts`: `sendMail` accepts `dedupeKey`; skips send if a `SENT` email_log already exists for that key (logged to `email_logs.dedupe_key`). Payment-approved and paper-submitted emails use dedupe keys.
   - **Verification**: `backend` (`npm run build`, `npx tsc --noEmit`) and `frontend` (`npx tsc --noEmit; npm run build`) both pass clean (77 static routes + 2 dynamic API routes, exit code 0). Concurrency test script added at `scratch/test_concurrency_dupes.js` (10 parallel payments + 10 parallel papers for one delegate, asserts exactly one visible record each, tests same-key retry and same-UTR attempt).
   - Removed 3 campus cards from Why NSIT section (UI only).
   - Removed 23-24 circle badge from the conference dates timeline card (UI only).
   - Redesigned Verify Payment modal to fit one screen (UI only).
   - Rebuilt Order Breakdown card on fees page (UI only).
   - Removed duplicate old verify modal; fixed overlap.
    - Fixed receipt download to call the backend API with JWT using `api.getBlob(...)` and proper error mapping, and added print stylesheet (`@media print`) isolating pass/receipt cards with unambiguous IST dates.
    - Removed public /announcements page; redirects to /notices (UI only).

- **STAGE N — Admin Crash Fix, Real AI Review Notes, Email Dedupe & Status Page Redesign** *(Done)*:
   - **`/admin` Crash Root Cause (UNCONFIRMED in early logs, now CONFIRMED & FIXED)**: `AdminDashboardOverviewPage` (`frontend/src/app/admin/page.tsx`) called `.filter()` and `.reduce()` on `registrations` and `papers` arrays without null checks when API payloads or local cache entries returned non-array values or missing attributes after a submission decision save. Fixed by wrapping array helpers with `Array.isArray(...)` and adding fallback defaults, plus creating an admin error boundary (`frontend/src/app/admin/error.tsx`) that catches unhandled exceptions and logs stack traces.
   - **PDF Status**: Fully verified with PDF magic bytes validation (`%PDF-`), Vercel Blob private storage streaming (`getPrivateBlobStream`), SHA-256 integrity checks, and direct download routing (`res.download` / stream).
   - **AI Review Fix**: Removed hardcoded heuristic fake scores (`Originality Score 82%`, `AI-Writing Likelihood Low (<18%)`). Replaced with true Gemini-powered structured academic peer review notes (`/api/ai-paper-review`), returning summary, strengths, weaknesses, methodology concerns, track fit, language quality, and suggested reviewer questions under "AI-assisted Reviewer Notes" with required disclaimer.
   - **Email Deduplicate & Cold Start Fix**: Added a server-side `dedupeKey` (`paper_review_notif:${id}:${normalizedStatus}`) and disabled the Save button while saving in `AdminSubmissionsPage` to ensure exactly one notification email is dispatched per review decision save. Optimized database cold starts in `databasePg.ts` by caching a `schema_version` in `site_settings` so serverless instances skip redundant full table initialization checks on every normal API request.
   - **Status Page Redesign**: Redesigned `frontend/src/app/papers/status/page.tsx` with a centered container (`max-width: 1100px`), responsive horizontal/vertical timeline steps, clickable submission cards, committee note callouts, and clean spacing with zero edge-touching.
   - **Verification**: Backend and frontend production builds pass clean (`npm run build`, `next build`). Committed and pushed to `origin main`.

---

## PHASE 0: DIAGNOSIS (Volunteer Dashboard, Admin Connection & Security Audit)

### 1. Security Headers & Camera Access
- **Permissions-Policy (`camera=()`) — BROKEN:**
  - `frontend/next.config.js` (line 27) and `backend/src/app.ts` (line 34) set `Permissions-Policy: camera=(), microphone=(self), geolocation=(), ...`.
  - Blocking `camera=()` at the HTTP header level causes `Html5Qrcode` / `getUserMedia` to fail with `"Could not access rear camera. Please ensure camera permissions are granted"`. Needs `camera=(self)`.

### 2. Feature-by-Feature Status
- **Volunteer Registration (`/volunteers/register`, `POST /api/volunteers/register`) — WORKS (with localStorage initial state):**
  - Backend checks `volunteer_controls` (`isOpen`, `maxLimit`) in `site_settings` and persists to PostgreSQL `volunteers` with bcrypt-hashed password.
  - Frontend `register/page.tsx` still initializes state from `VolunteerService.getControls()` and `VolunteerService.getAll().length` (`localStorage`) before `fetchControls()` resolves.
- **Admin Approval / Rejection / Duty Assignment / Password Reset (`/admin/volunteers`, `volunteers.controller.ts`) — HALF-BUILT:**
  - `GET /api/volunteers`, `PATCH /api/volunteers/:id/approve`, `PATCH /api/volunteers/:id/reject`, `POST /api/volunteers/:id/reset-password` work against PostgreSQL with `audit_logs` and `sendMail`.
  - **Missing in `/admin/volunteers`:** No near-real-time polling/SSE; no `suspended` status; no team/shift assignment; no live SOS board, Ask Admin inbox, photo moderation, hospitality guest management, AV/IT/Sessions/Help Desk controls, volunteer notice CRUD UI, or attendance report.
- **Volunteer Login & `/api/volunteers/me` (`/volunteers`, `POST /api/volunteers/login`) — WORKS (with localStorage dependency):**
  - `POST /api/volunteers/login` issues JWT (`role: 'VOLUNTEER'`) and `GET /api/volunteers/me` returns live PostgreSQL volunteer data.
  - `volunteers/page.tsx` still reads/writes `localStorage` (`etims2027_current_volunteer`) and falls back to `VolunteerService.login()` (`localStorage`). `GET /api/volunteers/me` only uses `requireAuth` without verifying `VOLUNTEER` role.
- **QR Scanner & Participant Check-In (`/volunteers` Check-In screen, `/admin/scan`, `POST /api/checkin/scan`) — BROKEN:**
  - Blocked by `Permissions-Policy: camera=()`.
  - `volunteers/page.tsx` (line 748) calls `html5QrCode.start({ facingMode: "environment" }, ...)` with no fallback chain (`{exact:"environment"}` → `{ideal:"environment"}` → `getCameras()`), no specific error handling (`NotAllowedError`, `NotFoundError`, `NotReadableError`, insecure context), no image-file upload fallback, no torch toggle, no front/rear camera switch, and uses `alert()`.
  - `volunteers/page.tsx` (line 660) reads `localStorage.getItem('etims.jwt_token')` (participant token key) instead of `etims.volunteer_jwt_token` / `apiClient`.
  - `checkin.controller.ts` does not verify that a `VOLUNTEER` is `approved` and has check-in/registration duty assigned.
- **Duty Portal Screens (`/volunteers/page.tsx`) — HALF-BUILT / BROKEN:**
  - **Photography & Outreach (`activeScreen === 'photos'`):** **BROKEN (FAKE)** — line 616 triggers `alert('Photo successfully uploaded for admin moderation!')` without calling `POST /api/volunteers/photos`.
  - **Registration & Helpdesk (`activeScreen === 'helpdesk'`):** **BROKEN for Volunteers** — line 410 calls `GET /api/delegates` (blocked with `403` for `VOLUNTEER` by `requireStaff`); `VolunteersController.helpdeskSearch` exists in the controller but is not mounted in `volunteers.routes.ts`.
  - **Sessions (`sessions`), AV/IT (`avit`), Hospitality (`hospitality`):** **HALF-BUILT** — backend routes exist, but frontend uses `alert()` (AV/IT) and manual `document.getElementById(...)` DOM manipulation (Hospitality) instead of React state, and lacks loading/error/empty/idempotency states.
  - **Notices, My Day (shifts + attendance Check-In/Out), Ask Admin (queries), Team SOS, Lost & Found, Emergency Contacts, Venue Guide, Extras:** **MISSING in UI / HALF-BUILT** — backend methods (`getVolunteerNotices`, `getSosAlerts`, `getVolunteerQueries`, `getExtras`, etc.) exist in `volunteers.controller.ts`, **but none of them are rendered or wired in `frontend/src/app/volunteers/page.tsx`**.
- **Volunteer Endpoint Authorization (`backend/src/routes/volunteers.routes.ts`) — SECURITY GAP:**
  - `extras`, `queries`, `sos`, `photos`, `hospitality/:id/receive`, `avit`, `sessions/:id/status`, `helpdesk/queries` only use `requireAuth` (allowing any logged-in `DELEGATE` token to call volunteer endpoints), with no `VOLUNTEER`/staff role check, no approved status check, no duty check, and no rate limiting.
- **Admin Staff Roles & Settings (`/admin/staff`, `/admin/settings`) — HALF-BUILT:**
  - `/admin/staff/page.tsx` reads/writes `CustomAdminAccount` and `etims_super_admin_email` in `localStorage` (`AuthService.getCustomAdmins()`), without server-side 6-role enforcement.
  - `/admin/settings/page.tsx` lacks Super Admin switches for duty portal ON/OFF, SOS ON/OFF, and photo upload ON/OFF.
- **Visible "Delegate" Wording:** Still appears in some volunteer/check-in UI strings and controller messages (needs renaming to "Participant").

### 3. Browser Storage (`localStorage`/`sessionStorage`) Still Used for Data (Non-Token)
1. `frontend/src/app/volunteers/page.tsx`: `etims2027_current_volunteer` (volunteer profile/duties), `etims.jwt_token` (line 660), `VolunteerService.login()` fallback.
2. `frontend/src/app/volunteers/register/page.tsx`: `VolunteerService.getControls()`, `VolunteerService.getAll().length`.
3. `frontend/src/app/admin/volunteers/page.tsx`: `VolunteerService.getAll()`, `VolunteerService.getControls()`, `VolunteerService.fetchAll().catch(() => VolunteerService.getAll())`.
4. `frontend/src/services/volunteer.service.ts`: `etims2027_volunteers_db`, `etims2027_volunteer_controls`.
5. `frontend/src/app/admin/staff/page.tsx`: `AuthService.getCustomAdmins()`, `etims_super_admin_email`.
6. `frontend/src/app/admin/scan/page.tsx`: `CheckinService.getStats()` fallback.

---

## PHASE 1: VOLUNTEER DUTY WORKSPACES, CAMERA & RBAC FIXES *(Done)*
- **Camera & Permissions-Policy:** Changed `Permissions-Policy` from `camera=()` to `camera=(self)` in `frontend/next.config.js` and `backend/src/app.ts`.
- **QR Scanner (`frontend/src/components/volunteers/QrScannerWidget.tsx`):** Added camera fallback chain (`exact: environment` -> `ideal: environment` -> `getCameras()`), specific error messages (`NotAllowedError`, `NotFoundError`, `NotReadableError`, insecure context), Upload QR Photo fallback, Manual Code form, Switch Camera, Torch toggle, and clean unmount stop.
- **All 6 Duty Workspaces (`frontend/src/app/volunteers/page.tsx`):** Replaced `alert()`, `innerHTML` / `window.*` hacks, and `localStorage` data reads with React state, loading/empty/error states, in-page toasts, and PostgreSQL APIs (`checkin`, `helpdesk`, `sessions`, `avit`, `hospitality`, `photos`).
- **Backend Routes, RBAC & Photo Storage (`backend/src/middleware/auth.middleware.ts`, `volunteers.routes.ts`, `checkin.routes.ts`, `volunteers.controller.ts`):**
  - Added `requireApprovedVolunteer(dutyKeywords?)` to enforce approved volunteer status + duty scoping on `/api/volunteers/*` and `/api/checkin/scan` & `/stats` (keeping `/checkin/undo` staff-only).
  - Mounted missing `GET /helpdesk/search`, `GET /sessions`, `GET /avit`, `GET /hospitality`, `GET /photos` routes.
  - Replaced Vercel Blob in `uploadPhoto` with validated JPEG/PNG/WEBP magic-byte check + PostgreSQL storage.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `81/81` pages exit `0`), and live API test (`scratch/test_6_workspaces.js` -> all 6 workspaces `200 OK`, `/checkin/undo` as volunteer `403`) passed.

---

## ID CARD GENERATOR, COMMITTEES & ADVISORY PHOTO CMS, OPTIONAL PARTICIPANT PHOTO *(Done)*
- **Admin ID Card Generator (`/admin/id-cards`, linked in `AdminSidebar`, `AdminTabs`, `roles.ts`, `admin/staff/page.tsx`):**
  - **1. Participant ID Cards:** Auto-lists Participants from PostgreSQL (`GET /api/payments` + `GET /api/delegates`) with filter (`Payment Verified Only`, `All Payment Submitted`, `All Registered Participants`), search, QR gate pass, optional uploaded photo or automatic initials avatar fallback, single & bulk print, and multi-up A4 PDF download (`frontend/src/utils/idCardPdf.ts`).
  - **2. Approved Volunteer ID Cards:** Auto-lists all admin-approved volunteers from `GET /api/volunteers` with official Student Corps ID styling, single & bulk print + PDF download.
  - **3. Faculty / Teachers Manual ID Cards:** Create/edit/delete manual Faculty, Teacher, Patron, Co-Convenor, or Advisory ID cards with optional photo upload (`compressPortraitPhoto`) and 1-click **"Import All Teachers & Advisors from Committees"**, persisted in PostgreSQL `site_settings` (`manual_id_cards`).
- **Committees & Advisory Photos CMS (`/admin/committees` + Home + `/committees`):**
  - Created `frontend/src/data/committeesData.ts` (`DEFAULT_COMMITTEES_CONFIG` + `mergeCommitteesConfig`) and `/admin/committees` editor backed by PostgreSQL (`site_settings` `committees_config`).
  - Admin can edit Organising Structure, Co-Convenors, Advisory Committee (with optional photo upload), and Student Volunteers / Teacher Coordinators (add any teacher or volunteer name with optional photo — not compulsory).
  - Updated `frontend/src/app/page.tsx` (Section 05) and `frontend/src/app/committees/page.tsx` to load live `committees_config` from `CmsService.fetchPublicSettings()`, displaying Advisory Committee circular photos (with initials fallback when no photo is uploaded) and the Volunteer Coordinators section.
- **Optional Participant Photo Upload (`/participant/register`, `/participant/profile`, `/participant` Digital ID Card):**
  - Added optional photo uploader with compression (`frontend/src/utils/imageCompress.ts`) in registration and profile; not compulsory (falls back automatically to avatar/initials on Digital ID Card and Admin ID Card Generator).
  - Updated `backend/src/controllers/delegates.controller.ts` (`mapProfileRow`) and `payments.controller.ts` (`listRegistrations`) to return `photoUrl` / `photo_url`.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `83/83` pages exit `0`), and isolated DB test (`scratch/test_idcards_and_committees.js` -> profile with/without photo, payments `photo_url`, `committees_config`, `manual_id_cards`, approved volunteers, exit `0`) passed.

---

## DYNAMIC REGISTRATION FORM CMS, HOSTEL ACCOMMODATION, MEAL PREFERENCE & MEAL QR SYSTEM *(Done)*
- **Admin Registration & Meal CMS (`/admin/registration-form` + `frontend/src/data/registrationFormData.ts`, linked in `AdminSidebar`, `AdminTabs`, `roles.ts`, `admin/staff/page.tsx`):**
  - Built 3-tab Admin CMS editor backed by PostgreSQL `site_settings` (`registration_form_config`):
    1. **Hostel Accommodation, Food Menu & Meal QR:** Switch Hostel `available` vs `unavailable` + concise explanation notes (`shortNoteAvailable` / `shortNoteUnavailable`), toggle Meal Yes/No food-wastage prompt + edit Food Menu options (`menuOptions`), and toggle `mealQrEnabled` + customize Meal Slots (`mealSlots`).
    2. **Form Fields (Optional / Required / Add New):** Toggle any field `visible`, `required` (making any field optional), edit labels/placeholders/dropdown options, or add custom fields (`customFields`).
    3. **Categories, Headings & Sentences:** Enable/disable/rename all 3 categories (`student`, `teacher`, `industry`) and edit wizard titles, section headings, CTA labels, and consent sentences.
- **Participant Registration Wizard, Profile & Meal Pass QR (`/participant/register`, `/participant/profile`, `/participant`):**
  - Wired `/participant/register` and `/participant/profile` to load `registration_form_config` via `CmsService.fetchPublicSettings()`, apply dynamic headings/sentences/categories, respect `visible` & `required` flags, display Hostel availability + concise note, show Meal **Yes / No** (prevent food wastage) + dynamic menu options when `Yes`, and store `mealNeeded` and `customFields` in PostgreSQL `delegate_profiles.profile_json`.
  - Updated `/participant` Digital ID Card block to display the **Meal Pass QR** (`ETIMS27|MEAL|<participantCode|delegateId>|<mealPreference>`) when `mealQrEnabled` is ON and `profile.mealNeeded !== false` (or show an opted-out badge when `mealNeeded === false`).
- **Meal QR Scanner & Duplicate Prevention (`backend/src/controllers/checkin.controller.ts`, `checkin.routes.ts`, `databasePg.ts`, `checkin.service.ts`, `QrScannerWidget.tsx`, `admin/scan/page.tsx`):**
  - Bumped `schema_version` to `4` in `databasePg.ts` and added `meal_logs` table.
  - Added `CheckinController.scanMealQr` (`POST /api/checkin/meal-scan`) and `CheckinController.getMealStats` (`GET /api/checkin/meal-stats`), enforcing `mealQrEnabled === true` (returns `403 DISABLED` when off), rejecting opted-out participants (`400 OPTED_OUT`), preventing duplicate claims per `mealSlot` (`DUPLICATE`), and logging served meals (`SERVED`) in `meal_logs` & `audit_logs`.
  - Added Gate Pass vs Meal QR Mode toggle + slot selector in Volunteer `QrScannerWidget.tsx` and `MealQrScannerCard` in `/admin/scan`.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `84/84` static pages, exit `0`), and isolated `test_etims` schema E2E test (`scratch/test_reg_meal.js` -> `ALL_E2E_TESTS_PASSED`: config saved/loaded, optional & custom fields persisted, `403 DISABLED` when Meal QR off, `400 OPTED_OUT` when `mealNeeded=false`, `200 SERVED` + `200 DUPLICATE` guard, and `/checkin/meal-stats` count `1`, `test_etims` dropped cleanly).

---

## FOOD ID PASS BADGE (DEFAULT YES) & ADMIN HOSTEL ACCOMMODATION ALLOTMENT PORTAL *(Done)*
- **Visual Food Pass Verification on ID Cards & Default YES:**
  - Ensured `mealNeeded` defaults to `true` (Yes) and `dietaryPreference` / `mealPreference` defaults to `'Vegetarian'` in `backend/src/controllers/delegates.controller.ts` (`mapProfileRow` & `saveProfile`) whenever not explicitly opted out.
  - Added visual **Food Icon / Pass Badge** (`FOOD PASS: YES` in green / `FOOD PASS: NO (OPTED OUT)` in red) on `frontend/src/utils/idCardPdf.ts` (multi-up & single A4 ID card PDFs), `frontend/src/app/admin/id-cards/page.tsx` (screen preview + print), `frontend/src/utils/passPdf.ts` (Participant Entry Pass PDF), and `frontend/src/app/participant/page.tsx` (Digital ID Card) so volunteers/counters can verify food eligibility directly from any ID card without relying on a Meal QR scan.
- **Hostel Accommodation Allotment Portal (`/admin/accommodation`) & Email Notifications:**
  - Added `accommodationStatus` (`PENDING` | `APPROVED` | `NOT_ALLOTTED`), `accommodationAllotment` (`hostelBlock`, `roomNumber`, `fromDate`, `toDate`, `note`), and `accommodationNote` to `frontend/src/types/index.ts` and preserved admin allotment decisions when participants edit their profile in `backend/src/controllers/delegates.controller.ts`.
  - Added `GET /api/delegates/accommodation` (`listAccommodationRequests`) and `POST /api/delegates/:id/accommodation` (`decideAccommodation`) in `backend/src/controllers/delegates.controller.ts` and `backend/src/routes/delegates.routes.ts` (guarded by `requireStaff`, writes `audit_logs`, and sends automatic emails).
  - Added `'accommodation_approved'` (Hostel / Ward Name, Room Number, From Date – To Date, note) and `'accommodation_not_allotted'` templates to `backend/src/services/mail.service.ts`.
  - Built `/admin/accommodation` (`frontend/src/app/admin/accommodation/page.tsx`) and wired it into `AdminSidebar.tsx`, `AdminTabs.tsx`, `roles.ts`, and `admin/staff/page.tsx`.
  - Updated `/participant` Digital ID Card, `/participant/status`, and `/participant/profile` to show live Hostel Allotment details or the Not Allotted message, and let participants edit Gender / Arrival / Departure stay dates.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `85/85` static pages, exit `0`), and isolated `test_etims` schema E2E test (`scratch/test_food_and_accommodation.js` -> `ALL_ACCOMMODATION_AND_FOOD_TESTS_PASSED`: default `mealNeeded: true`, RBAC `403` for non-staff, `APPROVED` with Hostel/Ward + Room + From/To dates, `NOT_ALLOTTED` message, and both emails logged `SENT` in `email_logs`; `test_etims` dropped cleanly).

---

## UNIFIED ADMIN PARTICIPANT TRACKER, AUTOMATED LIFECYCLE EMAILS & PASS/TRACKER UPGRADE *(Done)*
- **Unified Admin Participant Profiles (`/admin/delegates`, `backend/src/controllers/delegates.controller.ts`):**
  - Expanded `GET /api/delegates` (`listDelegates`) to return unified status per participant: `passIssued`, `paymentStatus`, `transactionId`, `receiptNumber`, `amountPaid`, `paperCount`, and full `papers` array (`id`, `title`, `trackId`, `status`, `screeningNotes`).
  - Redesigned `/admin/delegates` (`frontend/src/app/admin/delegates/page.tsx`) with interactive KPI filters (`All Participants`, `Pass Issued`, `Payment Submitted (Verify)`, `Not Paid`, `Paper Submitted`, `No Paper Yet`) + combined status dropdown (`Pass Issued`, `Payment Submitted`, `No Paper`, `Paper Accepted`).
  - Added 1-click drill-down buttons: clicking any Paper pill opens `/admin/submissions?paperId=...` directly in review modal; clicking any pending Payment pill opens `/admin/registrations?search=...&open=1` directly on that proof; added 1-click `ID Card` jump (`/admin/id-cards?search=...&filter=all`).
  - Updated Admin navigation label from `Registrations & PhonePe` to `Registrations & Payments` across `AdminSidebar.tsx`, `AdminTabs.tsx`, and `admin/staff/page.tsx`.
- **Automated Lifecycle Emails & Attachments (`backend/src/controllers/delegates.controller.ts`, `payments.controller.ts`, `papers.controller.ts`, `mail.service.ts`, `backend/src/utils/passPdf.ts`):**
  - Registration completion (`saveProfile`): sends deduplicated `registration_success` email to the participant's registered email.
  - Payment approval (`verifyPayment`): created `generatePassPdfBuffer` in `backend/src/utils/passPdf.ts` and attached BOTH `ETIMS2027_Invoice_Receipt_<id>.pdf` AND `ETIMS2027_Participant_Pass_<id>.pdf` to the `payment_approved` email.
  - Paper submission (`submitPaper`): checks participant's verified fee status — sends `"Paper Submission Completed"` if fee is paid & approved, or `"Paper Received — Registration Fee Pending"` warning prompting fee payment for further evaluation.
  - Paper status updates (`updateStatus`): sends `paper_review` notification when decision/status updates (e.g. `ACCEPTED`, `UNDER_REVIEW`, `PEER_REVIEW`, `REJECTED`).
- **Portrait Photo on Participant Pass & Track Paper Review Status Redesign:**
  - Updated `frontend/src/app/participant/fees/page.tsx`, `frontend/src/app/participant/page.tsx`, and `frontend/src/utils/passPdf.ts` so the web Pass Card and downloaded Pass PDF both embed the participant's uploaded portrait photo (with initials fallback if omitted).
  - Rebuilt `frontend/src/app/papers/status/page.tsx` with a burgundy-to-gold lookup header, fee payment reminder banner if a paper is submitted without verified payment, selectable "My Submitted Papers" grid, Copy Paper ID control, 5-step visual pipeline (`Submitted -> Screening -> Peer Review -> Decision -> Camera-Ready`), and committee remarks callout.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `85/85` static pages, exit `0`), and isolated `test_etims` schema E2E test (`scratch/test_delegates_mail_lifecycle.js` -> `ALL_LIFECYCLE_TESTS_PASSED`: `registration_success` email, `paper_submitted` unpaid warning, `payment_approved` with both `Invoice_Receipt` + `Participant_Pass` PDF attachments, `paper_submitted` completed email after payment, `ACCEPTED` review email, and `GET /delegates` returning `paperCount: 2` + `passIssued: true`; `test_etims` dropped cleanly).

---

## PLATFORM UPGRADE: ID PHOTO TOGGLE, VOLUNTEER TOOLS, PUBLIC UX, OFFICIAL INQUIRIES & POSTGRESQL STAFF RBAC *(Done)*
- **Participant Virtual ID Card (`/participant`):**
  - Added direct photo upload/change (`compressPortraitPhoto` -> `DelegateService.saveProfileRemote`) and toggle between uploaded portrait photo and stylized avatar presets right inside the Virtual ID Card.
- **Volunteer Duty Portal (`/volunteers`, `volunteers.controller.ts`):**
  - Added `Download Volunteer ID (PDF)` alongside print; enriched Helpdesk participant lookup with non-PII Food Pass (`YES`/`NO`), Hostel allotment status badge, and 1-click `Print ID Card` PDF (`downloadIdCardsPdf`) for verified participants.
- **Landing, Schedule, Important Dates, Submission, Venue & Official Contact Flows:**
  - Unified `#countdown` and the numbered milestone roadmap inside `frontend/src/app/page.tsx` and removed the duplicate lower `SECTION 03` roadmap.
  - Redesigned `/schedule` and `/important-dates` with cross-route hyperlinks (`/tracks`, `/participant/submit-paper`, `/papers/status`, `/fees`, `/venue`, `/verify-certificate`).
  - Removed duplicate `Delegate Sign In` button on `/submission`; added Transit Distances & Secretariat Helpdesk hours to `/venue`.
  - Wired `/contact` `Send an Official Enquiry` to `POST /api/admin/email/inquiries`, updated `EmailController.createInquiry` to email Secretariat (`ADMIN_EMAIL`/`SMTP_USER`) + send sender acknowledgment, and added `Official Inquiries` (`/admin/email?tab=inbox`) to `AdminSidebar.tsx`.
- **Admin Dashboard Refresh & Review/Payment UI Upgrades:**
  - Added `Refresh Database` (`RefreshCw`) buttons across `/admin`, `/admin/submissions`, and `/admin/registrations`, plus KPI summary cards on Submissions Review and Registrations & Payments.
- **PostgreSQL Staff Admin RBAC & Super Admin Consolidation (`databasePg.ts`, `seedPg.ts`, `mail.service.ts`, `auth.controller.ts`, `auth.routes.ts`, `AdminAuthProvider.tsx`, `admin/staff/page.tsx`):**
  - Added `allowed_routes_json` to `users` (`schema_version` bumped to `5`), eliminated duplicate `SUPER_ADMIN` seeding in `seedPg.ts` when `ADMIN_EMAIL` is set, built `GET/POST/PATCH/DELETE /api/auth/staff` and `PUT /api/auth/super-credentials`, and emailed newly created/reset Staff Admins via `'staff_admin_created'` template without logging raw passwords in `email_logs`.
- **Verification:** `backend` (`npx tsc` exit `0`), `frontend` (`next build` `85/85` static pages, exit `0`), and isolated `test_etims` schema E2E script (`scratch/verify_updates.js` exit `0`, real Gmail SMTP delivery confirmed, `test_etims` dropped cleanly).

---

## SESSION REFRESH FIX, CLEAN ROADMAP, VENUE MAP, TOTP WIRING & SECURE PARTICIPANT DELETION *(Done)*
- **Session Refresh Persistence (`delegate.service.ts`, `DelegateAuthProvider.tsx`, `auth.service.ts`):**
  - Removed non-refreshed `loginTime` expiry checks and ensured `etims.jwt_token` + session metadata persist cleanly across page reloads without accidental logout (still isolated per role at login).
- **Institutional Roadmap Redesign & Venue Interactive Map (`page.tsx`, `venue/page.tsx`, `next.config.js`):**
  - Streamlined `#countdown` with larger readable rows, crisp single date badges, and cleaner typography; replaced undecided transit/helpdesk boxes on `/venue` with an embedded `"Meet Us Here!"` Google Map iframe (allowed via `frame-src` CSP).
- **High-Security Participant Deletion, Live TOTP 2FA & Browser Reset Clarification (`delegates.controller.ts`, `delegates.routes.ts`, `admin/settings/page.tsx`, `admin/settings/participants/page.tsx`):**
  - Added `DELETE /api/delegates/:id` (`SUPER_ADMIN` only, requiring `confirmPhrase === "DELETE <email>"` + transactional cascade + `audit_logs`) and `/admin/settings/participants` directory console linked from `/admin/settings`.
  - Wired `/admin/settings` TOTP 2FA card directly to `/api/auth/totp/*` and clarified that Factory Reset Browser Store only clears local browser cache/session storage without touching PostgreSQL.
