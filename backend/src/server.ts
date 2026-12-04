import { app } from './app';
import { ENV } from './config/env';
import { initDatabase } from './db/databasePg';
import fs from 'fs';
import path from 'path';

// Startup Environment & Directory Validation
console.log('[Startup] Validating environment variables and storage directories...');
if (!ENV.SMTP_USER || !ENV.SMTP_PASS) {
  console.warn('[Startup Warning] SMTP_USER or SMTP_PASS is missing in environment variables. Email notifications may fail.');
} else {
  console.log(`[Startup] Gmail SMTP configured successfully for user: ${ENV.SMTP_USER}`);
}

const requiredDirs = [
  ENV.UPLOAD_DIR,
  process.env.VERCEL ? path.resolve('/tmp', 'uploads', 'payments') : path.resolve(process.cwd(), './uploads/payments'),
  process.env.VERCEL ? path.resolve('/tmp', 'data') : path.resolve(process.cwd(), './data')
];

for (const dir of requiredDirs) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`[Startup] Created missing directory: ${dir}`);
    }
  } catch (e) {
    console.warn(`[Startup Warning] Could not create directory ${dir} on serverless filesystem:`, e);
  }
}

// Initialize and seed PostgreSQL database on start (safe for serverless cold start)
initDatabase().catch(err => {
  console.error('[Startup Error] Failed to initialize PostgreSQL database:', err);
});

// Only bind app.listen when running locally (not inside Vercel serverless functions)
if (!process.env.VERCEL) {
  app.listen(ENV.PORT, () => {
    console.log('\n================================================================');
    console.log('   ETIMS 2027 ENTERPRISE BACKEND REST API SERVER (PostgreSQL)');
    console.log('   1st National Conference on Emerging Technologies, Innovation');
    console.log('   and Multidisciplinary Studies (23–24 July 2027)');
    console.log('   Netaji Subhas Institute of Technology (NSIT), Bihta, Patna');
    console.log('   Notice Reference: NSIT/DO/NOT/128/26');
    console.log('================================================================');
    console.log(`\n  * API Base URL:       http://localhost:${ENV.PORT}/api`);
    console.log(`  * Health Check:       http://localhost:${ENV.PORT}/api/health`);
    console.log(`  * Database Engine:    PostgreSQL (Pool Connected)`);
    console.log(`  * Manuscript Storage: ${ENV.UPLOAD_DIR}`);
    console.log(`  * Environment:        ${ENV.NODE_ENV}`);
    console.log('================================================================\n');
  });
}

export default app;
