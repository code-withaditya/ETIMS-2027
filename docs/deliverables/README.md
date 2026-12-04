# ETIMS 2027 Conference Web Platform
**1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies**  
**Dates:** 23–24 July 2027  
**Organized by:** Netaji Subhas Institute of Technology (NSIT), Bihta, Patna  
**Notice Reference:** NSIT/DO/NOT/128/26  

---

## Live Production URLs & Endpoints
- **Live Frontend (Vercel):** [https://etims-2027-usai-ten.vercel.app/](https://etims-2027-usai-ten.vercel.app/)
- **Live Backend API (Vercel Functions):** [https://etims-backend.vercel.app/](https://etims-backend.vercel.app/)
- **API Health Check Endpoint:** [https://etims-backend.vercel.app/api/health](https://etims-backend.vercel.app/api/health)
- **GitHub Repository:** [https://github.com/code-withaditya/ETIMS-2027](https://github.com/code-withaditya/ETIMS-2027)

---

## Repository Architecture & Technology Stack
- **Frontend (`frontend/`):** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS / Custom Academic CSS, Bootstrap 5, Lucide Icons. Deployed on **Vercel**.
- **Backend (`backend/`):** Node.js, Express, TypeScript, JWT Authentication, Multer (multipart file handling), Nodemailer (Gmail SMTP secure TLS), Neon PostgreSQL (`pg` connection pool). Deployed on **Vercel Serverless Functions**.
- **Database:** Neon Serverless PostgreSQL (`blue-bar-06584473` under organization `org-patient-queen-85796514`).

---

## Repository Structure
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

## Environment Variable Templates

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

## Local Development & Run Instructions (Windows PowerShell)

1. **Clone & Install Dependencies:**
   ```powershell
   git clone https://github.com/code-withaditya/ETIMS-2027.git
   cd ETIMS-2027-Submission
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. **Configure Environment Files:**
   - Copy `backend/.env.example` to `backend/.env` and fill in your Neon PostgreSQL `DATABASE_URL` and Gmail `SMTP_*` secrets.
   - Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.

3. **Run Locally in Development Mode:**
   - Start Backend:
     ```powershell
     cd backend
     npm run dev
     ```
   - Start Frontend (in a separate terminal):
     ```powershell
     cd frontend
     npm run dev
     ```
   - Open `http://localhost:3000` in your browser.

---

## Vercel Deployment Workflow
1. **Backend Project (`backend/`):**
   - Create a new Vercel project with **Root Directory** set to `backend`.
   - Set Build Command to `npm run build` and Output Directory to `dist`.
   - Add all production environment variables (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `SMTP_*`).
2. **Frontend Project (`frontend/`):**
   - Create a new Vercel project with **Root Directory** set to `frontend`.
   - Set Build Command to `npm run build` and Output Directory to `.next`.
   - Add environment variables (`NEXT_PUBLIC_API_URL` pointing to your live backend).
