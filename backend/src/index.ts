import { app } from './app';
import { connectDatabase } from './db/databaseMongo';

export default async function handler(req: any, res: any) {
  try {
    // Set CORS headers for Vercel deployment
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    await connectDatabase();
    return app(req, res);
  } catch (error: any) {
    console.error('[Vercel Handler Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error (Database Connection Failed)',
      error: error.message
    });
  }
}
