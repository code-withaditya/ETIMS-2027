import { app } from './app';
import { connectDatabase } from './db/databaseMongo';

export default async function handler(req: any, res: any) {
  try {
    // Ensure DB is connected
    await connectDatabase();
    return app(req, res);
  } catch (error: any) {
    console.error('[Vercel Handler Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error (Database Connection Failed)',
      error: error.message,
      stack: error.stack
    });
  }
}
