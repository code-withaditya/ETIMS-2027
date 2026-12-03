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

export const app = express();

// Ensure upload directories exist
const paymentsUploadDir = path.resolve(process.cwd(), './uploads/payments');
if (!fs.existsSync(paymentsUploadDir)) {
  fs.mkdirSync(paymentsUploadDir, { recursive: true });
}

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://etims-2027-frontend.aditya08raj10.workers.dev'
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static uploads serving
app.use('/uploads', express.static(path.resolve(process.cwd(), './uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    status: 'UP',
    platform: 'ETIMS 2027 Conference Enterprise Backend',
    institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta, Patna',
    noticeRef: 'NSIT/DO/NOT/128/26',
    timestamp: new Date().toISOString(),
    database: 'SQLite (WAL Mode)'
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

// Global Error Handler
app.use(errorHandler);