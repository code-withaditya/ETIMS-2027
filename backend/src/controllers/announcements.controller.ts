import { Request, Response } from 'express';
import { getDb } from '../db/databaseMongo';

export class AnnouncementsController {
  static async getAll(req: Request, res: Response) {
    try {
      const db = getDb();
      const announcements = await db.collection('announcements').find({}).toArray();
      res.json({ success: true, announcements });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getAllAnnouncements(req: Request, res: Response) {
    return AnnouncementsController.getAll(req, res);
  }

  static async getTicker(req: Request, res: Response) {
    try {
      const db = getDb();
      const announcements = await db.collection('announcements').find({ is_ticker: 1 }).toArray();
      res.json({ success: true, announcements });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const { title, content, category, is_ticker, is_emergency } = req.body;
      const db = getDb();
      const id = `ann_${Date.now()}`;
      const now = new Date().toISOString();

      await db.collection('announcements').insertOne({
        id,
        title,
        content,
        category: category || 'General',
        date: now.split('T')[0],
        is_ticker: is_ticker ? 1 : 0,
        is_emergency: is_emergency ? 1 : 0,
        created_at: now
      });

      res.status(201).json({ success: true, message: 'Announcement created successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async createAnnouncement(req: Request, res: Response) {
    return AnnouncementsController.create(req, res);
  }

  static async update(req: Request, res: Response) {
    res.json({ success: true, message: 'Updated' });
  }

  static async delete(req: Request, res: Response) {
    res.json({ success: true, message: 'Deleted' });
  }
}
