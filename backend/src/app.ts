import fs from 'fs';
import path from 'path';
import express from 'express';
import cors from 'cors';
import { ENV } from './config/env';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './routes/auth.routes';
import delegatesRoutes from './routes/delegates.routes';
import papersRoutes from './routes/papers.routes';
import paymentsRoutes from './routes/payments.routes';
import checkinRoutes from './routes/checkin.routes';
import announcementsRoutes from './routes/announcements.routes';
import datesFeesRoutes from './routes/datesFees.routes';
import auditRoutes from './routes/audit.routes';
import aiRoutes from './routes/ai.routes';
import emailRoutes from './routes/email.routes';

export const app = express();

app.set('trust proxy', 1);

// Ensure upload directories exist safely
try {
  const uploadDir = ENV.UPLOAD_DIR || path.resolve(process.cwd(), './uploads/manuscripts');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const paymentsUploadDir = path.resolve(path.dirname(uploadDir), './payments');
  if (!fs.existsSync(paymentsUploadDir)) {
    fs.mkdirSync(paymentsUploadDir, { recursive: true });
  }
} catch (e) {
  console.warn('[App Warning] Could not ensure upload directories on serverless filesystem:', e);
}

// Middlewares
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(s => s.trim()) : [])
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (Postman, curl, mobile apps) or matching origins
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.some(ao => origin.endsWith('.vercel.app'))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static uploads serving
app.use('/uploads', express.static(path.resolve(process.cwd(), './uploads')));

// Root welcome route
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ETIMS 2027 API',
    health: '/api/health',
    platform: 'Enterprise Backend REST API'
  });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'UP',
    platform: 'ETIMS 2027 Conference Enterprise Backend',
    institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta, Patna',
    noticeRef: 'NSIT/DO/NOT/128/26',
    timestamp: new Date().toISOString(),
    database: 'PostgreSQL (Neon)'
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/delegates', delegatesRoutes);
app.use('/api/papers', papersRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api', datesFeesRoutes);
app.use('/api/audit-log', auditRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin/email', emailRoutes);

// Global Error Handler
app.use(errorHandler);