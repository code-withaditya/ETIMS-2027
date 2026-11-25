import { app } from './app';
import { ENV } from './config/env';
import { initDatabase } from './db/database';

// Initialize and seed database
initDatabase();

app.listen(ENV.PORT, () => {
  console.log('\n================================================================');
  console.log('   ETIMS 2027 ENTERPRISE BACKEND REST API SERVER');
  console.log('   1st National Conference on Emerging Technologies, Innovation');
  console.log('   and Multidisciplinary Studies (23–24 July 2027)');
  console.log('   Netaji Subhas Institute of Technology (NSIT), Bihta, Patna');
  console.log('   Notice Reference: NSIT/DO/NOT/128/26');
  console.log('================================================================');
  console.log(`\n  * API Base URL:       http://localhost:${ENV.PORT}/api`);
  console.log(`  * Health Check:       http://localhost:${ENV.PORT}/api/health`);
  console.log(`  * Database Engine:    SQLite (WAL Mode Enabled)`);
  console.log(`  * Manuscript Storage: ${ENV.UPLOAD_DIR}`);
  console.log(`  * Environment:        ${ENV.NODE_ENV}`);
  console.log('================================================================\n');
});
