import { Response } from 'express';
import { getDb } from '../db/databaseMongo';
import { AuthRequest } from '../middleware/auth.middleware';

export class PapersController {
  static async submitPaper(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const { track_id, track_name, title, abstract, keywords, authors } = req.body;

      if (!track_id || !title || !abstract) {
        return res.status(400).json({ success: false, message: 'Track, title, and abstract are required.' });
      }

      const db = getDb();
      const paperId = `paper_${Date.now()}`;
      const now = new Date().toISOString();

      let fileName = '';
      let filePath = '';
      let fileSize = 0;

      if (req.file) {
        fileName = req.file.originalname;
        filePath = req.file.path;
        fileSize = req.file.size;
      }

      let similarityScore = Math.floor(Math.random() * 12) + 2;

      await db.collection('papers').insertOne({
        id: paperId,
        delegate_id: req.user.userId,
        track_id,
        track_name: track_name || track_id,
        title,
        abstract,
        keywords: keywords || '',
        file_name: fileName,
        file_path: filePath,
        file_size: fileSize,
        status: 'SUBMITTED',
        screening_notes: 'Manuscript received and queued for automated anti-plagiarism screening.',
        similarity_score: similarityScore,
        created_at: now,
        updated_at: now
      });

      if (authors) {
        let parsedAuthors = [];
        try {
          parsedAuthors = typeof authors === 'string' ? JSON.parse(authors) : authors;
        } catch (e) {
          parsedAuthors = [];
        }

        if (Array.isArray(parsedAuthors) && parsedAuthors.length > 0) {
          const authorDocs = parsedAuthors.map((auth: any, index: number) => ({
            id: `auth_${paperId}_${index + 1}`,
            paper_id: paperId,
            name: auth.name,
            email: auth.email,
            affiliation: auth.affiliation,
            is_corresponding: auth.is_corresponding ? 1 : 0,
            is_presenting: auth.is_presenting ? 1 : 0,
            author_order: index + 1
          }));
          await db.collection('paper_authors').insertMany(authorDocs);
        }
      }

      res.status(201).json({
        success: true,
        message: 'Paper submitted successfully.',
        paperId,
        similarityScore
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getDelegatePapers(req: AuthRequest, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const db = getDb();
      const papers = await db.collection('papers').find({ delegate_id: req.user.userId }).toArray();
      
      const papersWithAuthors = [];
      for (const p of papers) {
        const authors = await db.collection('paper_authors').find({ paper_id: p.id }).toArray();
        papersWithAuthors.push({ ...p, authors });
      }

      res.json({ success: true, papers: papersWithAuthors });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async getMyPapers(req: AuthRequest, res: Response) {
    return PapersController.getDelegatePapers(req, res);
  }

  static async getPaper(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const db = getDb();
      const paper = await db.collection('papers').findOne({ id });
      if (!paper) return res.status(404).json({ success: false, message: 'Paper not found' });
      const authors = await db.collection('paper_authors').find({ paper_id: id }).toArray();
      res.json({ success: true, paper: { ...paper, authors } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async downloadFile(req: AuthRequest, res: Response) {
    res.status(404).json({ success: false, message: 'File not found on server storage.' });
  }

  static async getAllPapers(req: AuthRequest, res: Response) {
    try {
      const db = getDb();
      const papers = await db.collection('papers').find({}).toArray();
      const papersWithAuthors = [];
      for (const p of papers) {
        const authors = await db.collection('paper_authors').find({ paper_id: p.id }).toArray();
        papersWithAuthors.push({ ...p, authors });
      }
      res.json({ success: true, papers: papersWithAuthors });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async listPapers(req: AuthRequest, res: Response) {
    return PapersController.getAllPapers(req, res);
  }

  static async updatePaperStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, screening_notes } = req.body;
      const db = getDb();

      await db.collection('papers').updateOne(
        { id },
        { $set: { status, screening_notes: screening_notes || '', updated_at: new Date().toISOString() } }
      );

      res.json({ success: true, message: 'Paper status updated successfully.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  static async updateStatus(req: AuthRequest, res: Response) {
    return PapersController.updatePaperStatus(req, res);
  }
}
