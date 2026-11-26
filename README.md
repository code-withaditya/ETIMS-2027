# ETIMS 2027 — Official Conference Web Platform
## 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.19-green?style=flat-square&logo=express)](https://expressjs.com/)
[![SQLite/PostgreSQL](https://img.shields.io/badge/Database-SQLite%20%2F%20PostgreSQL-lightblue?style=flat-square)](https://www.sqlite.org/)

**Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna — 801106, Bihar, India**  
📅 **23–24 July 2027 (Tentative)** · 🏛️ **Physical Mode** · 📋 **Notice Ref: NSIT/DO/NOT/128/26**

</div>

---

## 👥 Student Team Details

| Name | Roll Number | Semester & Program |
| :--- | :---: | :--- |
| **Anushka Pathak** | `251043` | 3rd Sem, B.Tech CSE |
| **Aditya Raj** | `251050` | 3rd Sem, B.Tech CSE |

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Team Details](#-student-team-details)
3. [System Architecture & Key Features](#-system-architecture--key-features)
4. [Folder Structure](#-folder-structure)
5. [Environment Variables Reference](#-environment-variables-reference)
6. [Local Setup & Execution Guide](#-local-setup--execution-guide)
7. [College Server Deployment Checklist](#-college-server-deployment-checklist)
8. [Project Documentation Report](#-project-documentation-report)

---

## 🎓 Project Overview

The **ETIMS 2027 Conference Platform** is a fully-featured, production-grade web application built for the NSIT college website competition (Notice Ref: `NSIT/DO/NOT/128/26`). It provides a unified codebase with three distinct zones:
- **Public Showcase (`/`):** Informational pages, 8 technical tracks (T1–T8), registration fee calculator, and interactive Leaflet / OpenStreetMap venue map.
- **Delegate Portal (`/delegate/*`):** Secure signup/login with 2FA OTP, profile wizard, full paper submission (with AI abstract word counter), mock PhonePe payment gateway, and QR conference pass.
- **Staff Admin CMS (`/admin/*`):** RBAC-locked portal with 6 role tiers, audit logging, review workflows, manuscript evaluation rubrics, and QR check-in scanning.

---

## 🏗️ System Architecture & Key Features

- **Frontend:** Next.js 14.2 App Router (Static export support), Bootstrap 5.3 grid utilities, Lucide-react vector SVG icons, and Leaflet interactive venue map.
- **Backend:** Express.js + TypeScript REST API with support for SQLite (WAL mode) or PostgreSQL.
- **Security:** bcrypt password hashing, JWT session authentication, 5-fail lockout rate limiter, and cryptographic 24-bit QR pass checksums.
- **Interactive Add-ons:** Schedule timetable with `.ics` calendar export, Plagiarism similarity simulator, Reviewer scoring rubric, and Hall capacity tracking.

---

## 📁 Folder Structure

```
etims-2027/
├── frontend/                  # Next.js 14 App Router
│   ├── src/
│   │   ├── app/               # All pages & routes
│   │   ├── components/        # Reusable UI widgets & venue map
│   │   ├── context/           # Auth and Session providers
│   │   ├── services/          # Storage and API client layer
│   │   ├── utils/             # Validators, word counter, ICS generator
│   │   └── types/             # Domain TypeScript models
│   ├── public/                # Static assets (college-logo.png)
│   └── package.json
├── backend/                   # Express.js + TS + SQLite/PostgreSQL
│   ├── src/
│   │   ├── controllers/       # REST API endpoint handlers
│   │   ├── db/                # DB schema & auto-seeders (SQLite & Postgres)
│   │   ├── middleware/        # Auth, upload, and error handlers
│   │   └── routes/            # API router definitions
│   ├── data/                  # SQLite etims2027.db
│   ├── uploads/               # Manuscript PDF/DOCX storage
│   └── package.json
├── docs/                      # Project Documentation Report PDF
│   └── ETIMS-2027-Project-Documentation.pdf
├── launcher/                  # Zero-dependency offline Node.js static server
├── START-WINDOWS.bat          # Windows convenience launcher
├── start-mac-linux.sh         # macOS/Linux convenience launcher
└── README.md                  # This file
```

---

## ⚙️ Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | HTTP port for Express REST API | `5000` |
| `NODE_ENV` | Environment mode (`development` / `production`) | `development` |
| `JWT_SECRET` | Secret key for signing staff and delegate JWTs | `change_to_secure_college_secret_key_here` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin URL | `http://localhost:3000` |
| `DATABASE_URL` | PostgreSQL connection string (if using Postgres) | `postgres://postgres:postgres@localhost:5432/etims2027` |
| `DATABASE_PATH` | Local SQLite database file path | `./data/etims2027.db` |
| `UPLOAD_DIR` | Folder for storing manuscript files | `./uploads/manuscripts` |
| `MAX_FILE_SIZE_MB` | Maximum allowed manuscript upload size in MB | `10` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |
| `NEXT_PUBLIC_SITE_URL` | Public frontend deployment URL | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional Google Maps API key for venue map embedding | `` |

---

## 🚀 Local Setup & Execution Guide (Offline & Development)

### 👥 Sharing with Friends / Running on Another Computer
To run this project on your friend's computer, follow these simple steps:

**Prerequisites**
1. **Node.js**: Make sure Node.js (version 16 or newer) is installed on their computer. They can download it from [nodejs.org](https://nodejs.org/).

**Steps for Your Friend**
1. **Extract the ZIP file**: Unzip/extract the entire folder to a location on their computer (e.g., on their Desktop).
2. **Start the application**:
   - **On Windows**: Open the extracted folder and double-click the file named **`START-WINDOWS.bat`**.
   - **On Mac / Linux**: Open the extracted folder, open a terminal in that directory, and run the script:
     ```bash
     ./start-mac-linux.sh
     ```
3. **Open in browser**: The script will start a local server and display a message. Open any web browser (Chrome, Edge, Firefox, etc.) and go to:
   **`http://localhost:3000`**

### ⚡ Quick Offline Mode (Local Host)
To run this program on your local host, you can use the provided Windows batch script or start it manually via Node.js:

**Option 1: Using the automatic batch script (Recommended)**
Double-click the **`START-WINDOWS.bat`** file in the root project folder, or run it from your command prompt:
```cmd
.\START-WINDOWS.bat
```

**Option 2: Running manually**
If you want to start the static server directly using Node.js:
```cmd
node launcher\server.js
```

Once started, open your browser and navigate to:
**`http://localhost:3000`**

### 🛠️ Developer Mode (From Source)
If you wish to run the development servers manually:

1. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   ➡️ Open **http://localhost:3000**

2. **Backend (Optional for live DB persistence):**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   ➡️ API available at **http://localhost:5000/api**

---

## 🌐 Live Production Deployments

The ETIMS 2027 platform is live and connected in the cloud:
- **Frontend (Cloudflare Workers/Pages):** [https://etims-2027-frontend.aditya08raj10.workers.dev](https://etims-2027-frontend.aditya08raj10.workers.dev)
- **Backend API (Vercel):** [https://backend-kappa-steel-60.vercel.app](https://backend-kappa-steel-60.vercel.app)

---

## 🏛️ College Server Deployment Checklist

1. **Node.js Environment:** Ensure Node.js 18+ is installed on the college server.
2. **Database Setup:** Configure `DATABASE_URL` in `backend/.env` for PostgreSQL, or leave `DATABASE_PATH` for SQLite.
3. **Build Frontend:** Run `npm run build` inside `frontend/` to generate the production static bundle.
4. **Build Backend:** Run `npm run build` inside `backend/` to compile TypeScript to `dist/`.
5. **Process Manager:** Run the backend via PM2 (`pm2 start dist/server.js --name "etims-backend"`) or use the launcher server for static hosting.

---

## 📄 Project Documentation Report

The complete formal project reports and documentation have been compiled and saved to:
- 👉 **`docs/ETIMS-2027-Project-Documentation.pdf`**
- 👉 **`docs/ETIMS-2027-Project-Report.pdf`**

---
*Developed by Anushka Pathak (251043) and Aditya Raj (251050) — 3rd Sem, B.Tech CSE, NSIT Bihta, Patna.*
