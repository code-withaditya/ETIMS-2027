import { Response } from 'express';
import fs from 'fs';
import { db } from '../db/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { validateAbstractWordCount } from '../utils/wordCount';
import { BROCHURE_DATA } from '../config/brochureData';
import { MailService } from '../services/mail.service';

export class PapersController {
  /**
   * Submit a new paper
   */
  static submitPaper(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    if (!delegateId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { trackId, title, abstract, keywords, coAuthors } = req.body;

    if (!trackId || !title || !abstract) {
      return res.status(400).json({ success: false, message: 'Track ID, title, and abstract are required.' });
    }

    // Validate abstract word count (250–300 words)
    const wordValidation = validateAbstractWordCount(abstract);
    if (!wordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: wordValidation.message,
        wordCount: wordValidation.count
      });
    }

    // Resolve Track Name
    const track = BROCHURE_DATA.tracks.find(t => t.id === trackId.toUpperCase());
    const trackName = track ? track.title : `Track ${trackId}`;

    // Generate unique Paper ID (e.g. ETIMS27-T1-015)
    const countRow = db.prepare('SELECT COUNT(*) as count FROM papers WHERE track_id = ?').get(trackId.toUpperCase()) as { count: number };
    const seq = String(countRow.count + 1).padStart(3, '0');
    const paperId = `ETIMS27-${trackId.toUpperCase()}-${seq}`;

    const now = new Date().toISOString();
    const uploadedFile = req.file;

    const insertPaper = db.prepare(`
      INSERT INTO papers (
        id, delegate_id, track_id, track_name, title, abstract, keywords,
        file_name, file_path, file_size, status, screening_notes, similarity_score,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', 'Awaiting initial technical screening.', NULL, ?, ?)
    `);

    insertPaper.run(
      paperId,
      delegateId,
      trackId.toUpperCase(),
      trackName,
      title.trim(),
      abstract.trim(),
      keywords || '',
      uploadedFile ? uploadedFile.originalname : null,
      uploadedFile ? uploadedFile.path : null,
      uploadedFile ? uploadedFile.size : null,
      now,
      now
    );

    // Save corresponding author (current delegate)
    const user = db.prepare('SELECT name, email, mobile FROM users WHERE id = ?').get(delegateId) as any;
    const profile = db.prepare('SELECT institution FROM delegate_profiles WHERE delegate_id = ?').get(delegateId) as any;

    const insertAuthor = db.prepare(`
      INSERT INTO paper_authors (id, paper_id, name, email, affiliation, is_corresponding, is_presenting, author_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertAuthor.run(
      `auth_${Date.now()}_1`,
      paperId,
      user.name,
      user.email,
      profile?.institution || 'Author Institution',
      1,
      1,
      1
    );

    // Save additional co-authors if provided
    if (coAuthors) {
      let parsedAuthors: any[] = [];
      try {
        parsedAuthors = typeof coAuthors === 'string' ? JSON.parse(coAuthors) : coAuthors;
      } catch (err) {
        // Ignore invalid json
      }

      parsedAuthors.forEach((a, idx) => {
        if (a.name && a.email) {
          insertAuthor.run(
            `auth_${Date.now()}_${idx + 2}`,
            paperId,
            a.name,
            a.email,
            a.affiliation || 'Co-Author Affiliation',
            0,
            a.isPresenting ? 1 : 0,
            idx + 2
          );
        }
      });
    }

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, 'DELEGATE', 'PAPER_SUBMITTED', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      delegateId,
      user.name,
      `Submitted manuscript ${paperId} under Track ${trackId}.`,
      req.ip || '127.0.0.1'
    );

    const savedPaper = db.prepare('SELECT * FROM papers WHERE id = ?').get(paperId) as any;
    const savedAuthors = db.prepare('SELECT * FROM paper_authors WHERE paper_id = ?').all(paperId);

    // Send paper submission email
    if (user && user.email) {
      MailService.sendPaperSubmitted(user.email, {
        name: user.name || 'Delegate',
        paperId,
        paperTitle: title.trim(),
        trackName,
        submittedDate: new Date(now).toLocaleDateString('en-IN', { dateStyle: 'medium' })
      }).catch(err => console.error('[Paper Submission Email Error]', err));
    }

    res.status(201).json({
      success: true,
      message: `Paper submitted successfully. Your submission ID is ${paperId}.`,
      paper: {
        ...(savedPaper || {}),
        authors: savedAuthors
      }
    });
  }

  /**
   * Get papers submitted by logged-in delegate
   */
  static getMyPapers(req: AuthRequest, res: Response) {
    const delegateId = req.user?.userId;
    const papers = db.prepare('SELECT * FROM papers WHERE delegate_id = ? ORDER BY created_at DESC').all(delegateId) as any[];

    const withAuthors = papers.map(p => {
      const authors = db.prepare('SELECT * FROM paper_authors WHERE paper_id = ? ORDER BY author_order ASC').all(p.id);
      return { ...p, authors };
    });

    res.json({
      success: true,
      papers: withAuthors
    });
  }

  /**
   * List papers for Staff Admin
   */
  static listPapers(req: AuthRequest, res: Response) {
    const { track, status, search } = req.query;

    let query = `
      SELECT p.*, u.name as author_name, u.email as author_email, dp.institution as author_institution
      FROM papers p
      LEFT JOIN users u ON p.delegate_id = u.id
      LEFT JOIN delegate_profiles dp ON p.delegate_id = dp.delegate_id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (track) {
      query += ` AND p.track_id = ?`;
      params.push(track);
    }

    if (status) {
      query += ` AND p.status = ?`;
      params.push(status);
    }

    if (search) {
      query += ` AND (p.title LIKE ? OR p.id LIKE ? OR u.name LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    query += ` ORDER BY p.created_at DESC`;

    const papers = db.prepare(query).all(...params);

    res.json({
      success: true,
      count: papers.length,
      papers
    });
  }

  /**
   * Get single paper with authors
   */
  static getPaper(req: AuthRequest, res: Response) {
    const { id } = req.params;

    const paper = db.prepare(`
      SELECT p.*, u.name as author_name, u.email as author_email, dp.institution as author_institution
      FROM papers p
      LEFT JOIN users u ON p.delegate_id = u.id
      LEFT JOIN delegate_profiles dp ON p.delegate_id = dp.delegate_id
      WHERE p.id = ?
    `).get(id) as any;

    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }

    // Access check: Only paper owner or staff can view
    if (req.user?.role === 'DELEGATE' && req.user.userId !== paper.delegate_id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const authors = db.prepare('SELECT * FROM paper_authors WHERE paper_id = ? ORDER BY author_order ASC').all(id);

    res.json({
      success: true,
      paper: {
        ...paper,
        authors
      }
    });
  }

  /**
   * Update paper screening status (Staff Admin only)
   */
  static updateStatus(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { status, screeningNotes, similarityScore } = req.body;

    const validStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REVISE', 'REJECTED'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status required.' });
    }

    const paper = db.prepare('SELECT * FROM papers WHERE id = ?').get(id) as any;
    if (!paper) {
      return res.status(404).json({ success: false, message: 'Paper not found.' });
    }

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE papers SET
        status = ?,
        screening_notes = COALESCE(?, screening_notes),
        similarity_score = COALESCE(?, similarity_score),
        updated_at = ?
      WHERE id = ?
    `).run(
      status,
      screeningNotes || null,
      similarityScore !== undefined ? similarityScore : null,
      now,
      id
    );

    // Audit log
    db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, 'PAPER_SCREENING_UPDATE', ?, ?)
    `).run(
      `audit_${Date.now()}`,
      now,
      req.user?.userId || 'staff',
      req.user?.name || 'Staff Admin',
      req.user?.role || 'PAPER_COORDINATOR',
      `Updated status of paper ${id} to ${status}. Notes: ${screeningNotes || 'None'}`,
      req.ip || '127.0.0.1'
    );

    const updated = db.prepare('SELECT * FROM papers WHERE id = ?').get(id) as any;
    const authorUser = db.prepare('SELECT email, name FROM users WHERE id = ?').get(updated.delegate_id) as any;

    if (authorUser && authorUser.email) {
      if (status === 'ACCEPTED') {
        MailService.sendPaperAccepted(authorUser.email, {
          name: authorUser.name || 'Delegate',
          paperId: id,
          paperTitle: updated.title,
          trackName: updated.track_name
        }).catch(err => console.error('[Paper Acceptance Email Error]', err));
      } else {
        MailService.sendPaperReviewNotification(authorUser.email, {
          name: authorUser.name || 'Delegate',
          paperId: id,
          paperTitle: updated.title,
          reviewStatus: status,
          reviewComments: screeningNotes || 'Your paper review status has been updated by the committee.'
        }).catch(err => console.error('[Paper Review Email Error]', err));
      }
    }

    res.json({
      success: true,
      message: `Paper status updated to ${status}.`,
      paper: updated
    });
  }

  /**
   * Download manuscript file
   */
  static downloadFile(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const paper = db.prepare('SELECT * FROM papers WHERE id = ?').get(id) as any;

    if (!paper || !paper.file_path) {
      return res.status(404).json({ success: false, message: 'Manuscript file not found.' });
    }

    // Access check: Owner or staff
    if (req.user?.role === 'DELEGATE' && req.user.userId !== paper.delegate_id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (!fs.existsSync(paper.file_path)) {
      return res.status(404).json({ success: false, message: 'File not found on storage disk.' });
    }

    res.download(paper.file_path, paper.file_name || `${id}-manuscript.pdf`);
  }
}
