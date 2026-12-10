import express from 'express';
import cors from 'cors';
import { ENV } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { initDatabase, dbHealthCheck } from './db/databasePg';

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
import settingsRoutes from './routes/settings.routes';
import sponsorsRoutes from './routes/sponsors.routes';
import volunteersRoutes from './routes/volunteers.routes';
import certificatesRoutes from './routes/certificates.routes';

export const app = express();

app.set('trust proxy', 1);

// Security headers middleware
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  );
  // Restrictive CSP for the API backend (JSON responses only)
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; base-uri 'self';",
  );
  next();
});

// CORS Configuration (strict: only configured origins; localhost allowed only in non-production)
const parseOrigins = (val?: string) =>
  val ? val.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean) : [];

const allowedOrigins = Array.from(
  new Set([...parseOrigins(ENV.CORS_ORIGIN), ...parseOrigins(process.env.FRONTEND_URL)]),
);

// Allow localhost only when not running in production
if (ENV.NODE_ENV !== 'production') {
  allowedOrigins.push('http://localhost:3000', 'http://localhost:5173');
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${cleanOrigin} not allowed by CORS`));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Ensure PostgreSQL is reachable on serverless cold start (cheap connection check only).
// Full schema + seed is run once via `npm run db:init`, not on every request.
app.use('/api', async (_req, res, next) => {
  try {
    await dbHealthCheck();
    next();
  } catch (err) {
    console.error('[DB Cold-Start Check Error]:', err);
    res.status(500).json({ success: false, message: 'Database connection check failed.' });
  }
});

// Root welcome route
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ETIMS 2027 API',
    health: '/api/health',
    platform: 'Enterprise Backend REST API',
  });
});

// Health check
app.get('/api/health', async (_req, res) => {
  let dbStatus = 'connected';
  try {
    await dbHealthCheck();
  } catch {
    dbStatus = 'error';
  }
  res.json({
    ok: dbStatus === 'connected',
    status: dbStatus === 'connected' ? 'UP' : 'DEGRADED',
    platform: 'ETIMS 2027 Conference Enterprise Backend',
    institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta, Patna',
    noticeRef: 'NSIT/DO/NOT/128/26',
    timestamp: new Date().toISOString(),
    database: `PostgreSQL (${dbStatus})`,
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
app.use('/api/settings', settingsRoutes);
app.use('/api/sponsors', sponsorsRoutes);
app.use('/api/volunteers', volunteersRoutes);
app.use('/api/certificates', certificatesRoutes);

// Global Error Handler
app.use(errorHandler);
