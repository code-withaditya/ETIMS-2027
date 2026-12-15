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
    'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  );
  // Restrictive CSP for the API backend (JSON responses only)
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'none'; base-uri 'self';",
  );
  next();
});

// CORS Configuration (strict: production origin + regex for deployment-specific vercel subdomains)
const parseOrigins = (val?: string) =>
  val ? val.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean) : [];

const allowedOrigins = Array.from(
  new Set([...parseOrigins(ENV.CORS_ORIGIN), ...parseOrigins(process.env.FRONTEND_URL)]),
);

// Allow localhost only when not running in production
if (ENV.NODE_ENV !== 'production') {
  allowedOrigins.push('http://localhost:3000', 'http://localhost:5173');
}

const vercelDeploymentRegex = /^(https:\/\/etims-2027-(six|7a3q)(-[a-z0-9]+)?\.vercel\.app|https:\/\/etims-2027-usai(-[a-z0-9]+)?-aditya-9a68\.vercel\.app)$/;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin) || vercelDeploymentRegex.test(cleanOrigin)) {
        callback(null, true);
      } else {
        console.warn(`[CORS Blocked] Origin ${cleanOrigin} not allowed.`);
        callback(null, false);
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
    credentials: true,
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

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

// Ensure PostgreSQL schema & migrations are initialized once per cold start
app.use('/api', async (_req, res, next) => {
  try {
    await initDatabase();
    next();
  } catch (err: any) {
    console.error('[DB Init Middleware Error]', err);
    res.status(503).json({
      success: false,
      message: 'Database initialization failed. Service temporarily unavailable.',
    });
  }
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
