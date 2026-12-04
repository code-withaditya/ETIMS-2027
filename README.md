# ETIMS 2027 — Official Conference Web Platform
**1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies**  
**Host Institution:** Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna — 801106, Bihar, India  
**Dates:** 📅 23–24 July 2027 (Tentative) · 🏛️ Physical Mode · 📋 **Notice Ref:** NSIT/DO/NOT/128/26  

---

## 👥 Student Team Details

| Name | Roll Number | Semester & Program |
| :--- | :--- | :--- |
| **Anushka Pathak** | `251043` | 3rd Sem, B.Tech CSE |
| **Aditya Raj** | `251050` | 3rd Sem, B.Tech CSE |

---

## 📌 Table of Contents
1. [Project Overview](#project-overview)
2. [Live Production URLs & Endpoints](#live-production-urls--endpoints)
3. [System Architecture & Key Features](#system-architecture--key-features)
4. [Folder Structure](#folder-structure)
5. [Environment Variables Reference](#environment-variables-reference)
6. [Local Setup & Execution Guide](#local-setup--execution-guide)
7. [College Server & Cloud Deployment Checklist](#college-server--cloud-deployment-checklist)
8. [Project Documentation Report](#project-documentation-report)

---

## 1. Project Overview
The **ETIMS 2027 Conference Web Platform** is an enterprise-grade academic conference management system engineered to handle all operational workflows for NSIT Bihta's inaugural national conference. The platform supports secure delegate registrations, multi-track research paper submissions (Tracks T1–T8), peer-review tracking, payment reconciliation (PhonePe / UPI / Bank Transfer), cryptographic QR code pass generation, on-ground check-in scanning, and role-based staff administration.

---

## 2. Live Production URLs & Endpoints
- **Live Frontend (Vercel):** [https://etims-2027-usai-ten.vercel.app/](https://etims-2027-usai-ten.vercel.app/)
- **Live Backend API (Vercel Functions):** [https://etims-backend.vercel.app/](https://etims-backend.vercel.app/)
- **API Health Check Endpoint:** [https://etims-backend.vercel.app/api/health](https://etims-backend.vercel.app/api/health)
- **GitHub Repository:** [https://github.com/code-withaditya/ETIMS-2027](https://github.com/code-withaditya/ETIMS-2027)

---

## 3. System Architecture & Key Features
- **Frontend Layer:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Bootstrap 5, Lucide Icons. Designed with mobile-first responsiveness, sticky bottom navigation bars, slide-over navigation drawers, and touch-optimized tap targets (`min-h-[44px]`).
- **Backend API Layer:** Node.js, Express, TypeScript, JWT Stateless Session Authentication, Multer multipart file upload handling, Nodemailer with Gmail SMTP (secure TLS sockets), native Node.js crypto TOTP (RFC 6238). Deployed as serverless functions on **Vercel**.
- **Database Layer:** Neon Serverless PostgreSQL (`blue-bar-06584473` under organization `org-patient-queen-85796514`) accessed via the `pg` connection pool with SSL enforcement (`sslmode=require`).

### Key Features:
1. **Secure Auth & OTP Verification:** Database-backed OTP generation and 10-minute expiry verification via Gmail SMTP (`etims.notification.nsit@gmail.com`).
2. **Multi-Track Submissions:** Research manuscript upload supporting PDF format up to 10MB across 8 technical tracks (T1–T8).
3. **Payment Reconciliation & QR Passes:** Dynamic fee calculator with early-bird vs regular deadlines, PhonePe transaction verification, and cryptographic QR badge generation (`ETIMS27|REG|<registrationId>|<checksum>`).
4. **On-Ground Check-In Scanner:** Real-time venue check-in scanner (`/admin/scan`) powered by `html5-qrcode`.
5. **Role-Based Access Control (RBAC):** 6 distinct staff roles (`SUPER_ADMIN`, `CONFERENCE_ADMIN`, `PAPER_COORDINATOR`, `REGISTRATION_ADMIN`, `CONTENT_EDITOR`, `VOLUNTEER_COORDINATOR`) with secure permission guards.

---

## 4. Folder Structure
```text
ETIMS-2027-Submission/
├── backend/
│   ├── src/
│   │   ├── config/       # Environment & roles configuration
│   │   ├── controllers/  # Request handlers (auth, papers, delegates, payments, etc.)
│   │   ├── db/           # PostgreSQL pool connection & seeders
│   │   ├── middleware/   # JWT Auth, error handler, file upload handlers
│   │   ├── routes/       # Express API routes
│   │   ├── services/     # Mail service (Nodemailer Gmail SMTP)
│   │   ├── utils/        # JWT, OTP generation, QR checksums, native TOTP
│   │   ├── app.ts        # Express app definition & CORS
│   │   └── server.ts     # Server entry point & Vercel serverless export
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router pages & layouts
│   │   ├── components/   # UI components (Navbar, Footer, Admin CMS, etc.)
│   │   ├── context/      # Auth & state providers
│   │   ├── services/     # API client & service wrappers
│   │   └── utils/        # Validation, fee calculation, QR payload generators
│   └── package.json
└── docs/
    └── deliverables/     # Presentation deck, documentation, and handover reports
```

---

## 5. Environment Variables Reference

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=production
JWT_SECRET=super_secret_jwt_key_change_in_production_2027
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://etims-2027-usai-ten.vercel.app
FRONTEND_URL=https://etims-2027-usai-ten.vercel.app
DATABASE_URL=postgresql://neondb_owner:password@ep-fancy-sun-a87d00f7-pooler.eastus2.azure.neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://neondb_owner:password@ep-fancy-sun-a87d00f7.eastus2.azure.neon.tech/neondb?sslmode=require
MAX_FILE_SIZE_MB=10
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=etims.notification.nsit@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM_NAME="ETIMS 2027 - NSIT Bihta"
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=https://etims-backend.vercel.app/api
NEXT_PUBLIC_SITE_URL=https://etims-2027-usai-ten.vercel.app
```

---

## 6. Local Setup & Execution Guide (Windows PowerShell)

1. **Clone Repository & Install Dependencies:**
   ```powershell
   git clone https://github.com/code-withaditya/ETIMS-2027.git
   cd ETIMS-2027-Submission
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. **Configure Environment Files:**
   - Copy `backend/.env.example` to `backend/.env` and supply your Neon PostgreSQL `DATABASE_URL` and Gmail `SMTP_*` credentials.
   - Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.

3. **Run Locally in Development Mode:**
   - **Start Backend:**
     ```powershell
     cd backend
     npm run dev
     ```
   - **Start Frontend (in a separate PowerShell window):**
     ```powershell
     cd frontend
     npm run dev
     ```
   - Open `http://localhost:3000` in your browser.

---

## 7. College Server & Cloud Deployment Checklist
- **Backend on Vercel:** Deploy `backend/` with root directory set to `backend`, build command `npm run build`, output directory `dist`, and environment variables configured for Neon PostgreSQL and Gmail SMTP.
- **Frontend on Vercel:** Deploy `frontend/` with root directory set to `frontend`, build command `npm run build`, output directory `.next`, and `NEXT_PUBLIC_API_URL` pointing to the live backend URL.
- **Persistent Storage / Serverless Note:** On Vercel Serverless Functions, file uploads (`uploads/`) default to ephemeral `/tmp` storage. For permanent file persistence across serverless invocations, configure Cloudinary, Supabase Storage, or AWS S3 in production.

---

## 8. Project Documentation Report
For formal institutional submission, a comprehensive handover report and presentation deck are pre-compiled and packaged inside `ETIMS-2027-Deliverables.zip` in the repository root:
- **`docs/deliverables/README.md`**
- **`docs/deliverables/PROJECT_DOCUMENTATION.md`**
- **`docs/deliverables/TEAMMATE_REPORT.html` & `.pdf`**
- **`docs/deliverables/presentation/index.html`**
