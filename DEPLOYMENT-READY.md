# ETIMS 2027 — MongoDB Atlas & Vercel Deployment Configuration

## 🔐 MongoDB Atlas Connection String
Your MongoDB Atlas URI has been successfully configured across the backend environment settings:
```env
MONGODB_URI=mongodb+srv://aditya08raj10_db_user:aditya08raj10_db_user@cluster0.o1xtjrb.mongodb.net/etims2027?retryWrites=true&w=majority
```

---

## 🚀 Ready for Live Deployment

### 1. Backend (`Vercel`)
- **Repository Root:** `backend/`
- **Environment Variables to add in Vercel Dashboard:**
  - `MONGODB_URI`: `mongodb+srv://aditya08raj10_db_user:aditya08raj10_db_user@cluster0.o1xtjrb.mongodb.net/etims2027?retryWrites=true&w=majority`
  - `DB_NAME`: `etims2027`
  - `JWT_SECRET`: `etims_2027_conference_nsit_bihta_jwt_secret_key_987654321`
  - `NODE_ENV`: `production`

### 2. Frontend (`Cloudflare Pages`)
- **Environment Variables in Cloudflare Pages:**
  - `NEXT_PUBLIC_API_URL`: `https://<your-vercel-backend-url>/api`
  - `NEXT_PUBLIC_SITE_URL`: `https://etims-2027.pages.dev`
