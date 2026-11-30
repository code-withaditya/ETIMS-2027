import { app } from './app';
import { ENV } from './config/env';
import { connectDatabase } from './db/databaseMongo';

async function startServer() {
  try {
    await connectDatabase();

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
      console.log(`  * Database Engine:    MongoDB Atlas`);
      console.log(`  * Manuscript Storage: ${ENV.UPLOAD_DIR}`);
      console.log(`  * Environment:        ${ENV.NODE_ENV}`);
      console.log('================================================================\n');
    });
  } catch (error) {
    console.error('[Server] Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
