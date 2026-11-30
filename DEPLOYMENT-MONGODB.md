# ETIMS 2027 — MongoDB Atlas & Cloudflare Deployment Guide

## 🌐 Deployment Configuration

The ETIMS 2027 platform is fully migrated from local SQLite to **MongoDB Atlas** for cloud deployment on **Vercel** (Backend REST API) and **Cloudflare Pages** (Frontend).

---

### 1. Backend Deployment (`Vercel` + `MongoDB Atlas`)

1. **Environment Variables (`backend/.env` or Vercel Project Settings):**
   ```env
   PORT=5000
   NODE_ENV=production
   JWT_SECRET=your_secure_college_jwt_secret_key_here
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=https://etims-2027.pages.dev
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   DB_NAME=etims2027
   UPLOAD_DIR=./uploads/manuscripts
   MAX_FILE_SIZE_MB=10
   ```

2. **Vercel Deployment:**
   - Link your backend GitHub repository to Vercel.
   - Set Root Directory to `backend`.
   - Build Command: `npm run build`
   - Output / Start: `dist/server.js` (or configured via `vercel.json`).

---

### 2. Frontend Deployment (`Cloudflare Pages`)

1. **Environment Variables (`frontend/.env.production`):**
   ```env
   NEXT_PUBLIC_API_URL=https://<your-backend-vercel-url>/api
   NEXT_PUBLIC_SITE_URL=https://etims-2027.pages.dev
   ```

2. **Cloudflare Pages Build Settings:**
   - Framework preset: `Next.js (Static HTML Export)`
   - Build command: `npm run build`
   - Build output directory: `out`
