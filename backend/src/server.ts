import { app } from './app';
import { ENV } from './config/env';

console.log('[Startup] Validating environment variables...');
if (!ENV.SMTP_USER || !ENV.SMTP_PASS) {
  console.warn('[Startup Warning] SMTP_USER or SMTP_PASS is missing in environment variables.');
} else {
  console.log('[Startup] Gmail SMTP configured successfully.');
}

if (!process.env.VERCEL) {
  app.listen(ENV.PORT, () => {
    console.log('\n================================================================');
    console.log('   ETIMS 2027 ENTERPRISE BACKEND REST API SERVER (PostgreSQL)');
    console.log('================================================================\n');
  });
}

export default app;
