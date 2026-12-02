import { app } from './app';
import { connectDatabase } from './db/databaseMongo';

export default async function handler(req: any, res: any) {
  try {
    // Set robust CORS headers for Vercel serverless environment
    const origin = req.headers.origin || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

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
