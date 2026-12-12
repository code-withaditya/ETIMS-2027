import { Response } from 'express';
import fs from 'fs';
import crypto from 'crypto';
import { Readable } from 'stream';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';
import { countWords } from '../utils/wordCount';
import { validateUploadedFile, isPdfBuffer, isDocxBuffer } from '../utils/fileValidation';
import { ENV } from '../config/env';
import { BROCHURE_DATA } from '../config/brochureData';
import {
  uploadFile,
  createScopedBlobUploadToken,
  getBlobMetadata,
  getPrivateBlobStream,
  deleteBlob,
} from '../services/storage.service';
import { sendMail } from '../services/mail.service';

const MAX_PAPER_BYTES = 10 * 1024 * 1024;
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

async function readMagicHeaderFromStream(stream: ReadableStream<Uint8Array>): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < 16) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).subarray(0, 16);
}

function normalizePaperStatus(status?: string): string {
  const upper = String(status || '').trim().toUpperCase();
  if (upper === 'UNDER_SCREENING') return 'UNDER_REVIEW';
  return upper;
}

export class PapersController {
  /**
   * Issue short-lived client upload token for direct browser -> private Vercel Blob upload (up to 10 MB PDF/DOCX).
   * Only authenticated users/participants can request a token, scoped to their own userId prefix.
   */
  static async createUploadToken(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      if (!delegateId) {
        return res.status(401).json({ success: false, message: 'Authentication required to upload manuscripts.' });
      }

      const { filename, contentType, size } = req.body || {};
      const rawName = String(filename || '').trim();
      const lower = rawName.toLowerCase();
      const isPdf = lower.endsWith('.pdf');
      const isDocx = lower.endsWith('.docx');

      if (!rawName || (!isPdf && !isDocx)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid file format. Only PDF (.pdf) or DOCX (.docx) files are accepted.',
        });
      }

      const numSize = Number(size || 0);
      if (!Number.isFinite(numSize) || numSize <= 0 || numSize > MAX_PAPER_BYTES) {
        return res.status(400).json({
          success: false,
          message: 'File size must be between 1 byte and 10 MB.',
        });
      }

      const expectedMime = isPdf ? 'application/pdf' : DOCX_MIME;
      const cleanType = String(contentType || expectedMime);
      const allowedContentTypes = isPdf
        ? ['application/pdf']
        : [DOCX_MIME, 'application/octet-stream'];

      if (!allowedContentTypes.includes(cleanType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid MIME type for ${isPdf ? 'PDF' : 'DOCX'} file.`,
        });
      }

      const safeFilename = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const pathname = `etims2027/manuscripts/${delegateId}/${uniquePrefix}-${safeFilename}`;

      const clientToken = await createScopedBlobUploadToken({
        pathname,
        allowedContentTypes,
        maximumSizeInBytes: MAX_PAPER_BYTES,
      });

      return res.json({
        success: true,
        clientToken,
        pathname,
        access: 'private',
        contentType: cleanType,
      });
    } catch (error: any) {
      console.error('[PapersController.createUploadToken Error]:', error);
      return res.status(500).json({
        success: false,
        message: error?.message || 'Failed to generate upload token.',
      });
    }
  }

  /**
   * Submit a new paper (PostgreSQL + Paper Received Email)
   * Idempotent: repeat Idempotency-Key returns the existing record (201).
   * Duplicate (delegate_id + title_hash) blocked in blocked_attempts (DB-only, never shown in UI).
   */
  static async submitPaper(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      if (!delegateId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      const idempotencyKey = req.headers['idempotency-key'] as string | undefined;
      const now = new Date().toISOString();

      const {
        trackId,
        title,
        abstract,
        abstractText,
        keywords,
        coAuthors,
        fileName,
        fileSize,
        blobUrl,
        blobPathname,
      } = req.body;

      const resolvedAbstract = (abstract || abstractText || '').trim();

      if (!trackId || !title || !resolvedAbstract) {
        return res.status(400).json({
          success: false,
          message: 'Track ID, title, and abstract are required.',
        });
      }

      const cleanTitle = String(title).trim();
      const titleHash = crypto.createHash('sha256').update(`${delegateId}|${cleanTitle.toLowerCase()}`).digest('hex').slice(0, 32);

      // Idempotency: if this key was already processed, return the existing record.
      if (idempotencyKey) {
        const existingKeyRes = await db.query(
          'SELECT * FROM papers_visible WHERE idempotency_key = $1',
          [idempotencyKey]
        );
        if (existingKeyRes.rows.length > 0) {
          const existing = existingKeyRes.rows[0];
          return res.status(201).json({
            success: true,
            message: 'Paper already submitted for this request. Returning existing record.',
            emailSent: false,
            paper: { ...existing, authors: [] },
            idempotent: true,
          });
        }
      }

      // Duplicate guard: same delegate + same title hash → blocked attempt.
      const existingTitleRes = await db.query(
        'SELECT id FROM papers_visible WHERE delegate_id = $1 AND title_hash = $2 LIMIT 1',
        [delegateId, titleHash]
      );
      if (existingTitleRes.rows.length > 0) {
        await db.query(
          `INSERT INTO blocked_attempts (id, delegate_id, attempt_type, idempotency_key, title_hash, reason, created_at)
           VALUES ($1, $2, 'paper', $3, $4, $5, $6)`,
          [`block_${Date.now()}`, delegateId, idempotencyKey || null, titleHash, 'DUPLICATE_PAPER', now]
        );
        await db.query(
          `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
           VALUES ($1, $2, $3, $4, $5, 'DUPLICATE_BLOCKED', $6, $7)`,
          [
            `audit_${Date.now()}`,
            now,
            delegateId,
            req.user?.name || 'Delegate',
            req.user?.role || 'DELEGATE',
            `Blocked duplicate paper submission for delegate ${delegateId}: title hash matches existing paper ${existingTitleRes.rows[0].id}`,
            req.ip || '127.0.0.1',
          ]
        );
        return res.status(409).json({
          success: false,
          message: 'A paper with this title has already been submitted for your registration.',
        });
      }

      const cleanTrackId = String(trackId).trim().toUpperCase();
      const wordCount = countWords(resolvedAbstract);
      const track = BROCHURE_DATA.tracks.find((t) => t.id === cleanTrackId);
      const trackName = track ? track.title : `Track ${cleanTrackId}`;

      const countRes = await db.query('SELECT COUNT(*) as count FROM papers_visible WHERE track_id = $1', [
        cleanTrackId,
      ]);
      let seqNum = parseInt(countRes.rows[0]?.count || '0', 10) + 1;
      let paperId = `ETIMS27-${cleanTrackId}-${String(seqNum).padStart(3, '0')}`;

      // Guard against collisions if concurrent inserts happen
      const dupCheck = await db.query('SELECT id FROM papers WHERE id = $1', [paperId]);
      if (dupCheck.rows.length > 0) {
        paperId = `ETIMS27-${cleanTrackId}-${String(seqNum).padStart(3, '0')}-${Date.now().toString(36).slice(-3).toUpperCase()}`;
      }

      const uploadedFile = req.file;
      const keywordsText = Array.isArray(keywords) ? keywords.join(', ') : String(keywords || '');
      const screeningDefault =
        wordCount >= 250 && wordCount <= 300
          ? 'Awaiting initial technical screening.'
          : `Awaiting initial technical screening (abstract: ${wordCount} words).`;

      let fileUrl: string | null = null;
      let fileNameStored: string | null = null;
      let fileSizeStored: number | null = null;

      if (uploadedFile) {
        const validation = validateUploadedFile(
          uploadedFile,
          ENV.MAX_FILE_SIZE_MB * 1024 * 1024,
        );
        if (!validation.valid) {
          return res.status(400).json({ success: false, message: validation.error });
        }
        const blob = await uploadFile(uploadedFile.buffer, uploadedFile.originalname, uploadedFile.mimetype);
        fileUrl = blob.url;
        fileNameStored = uploadedFile.originalname;
        fileSizeStored = uploadedFile.size;
      } else if (blobUrl && blobPathname) {
        const cleanPathname = String(blobPathname).replace(/^\/+/, '');
        const expectedPrefix = `etims2027/manuscripts/${delegateId}/`;
        if (!cleanPathname.startsWith(expectedPrefix)) {
          return res.status(403).json({
            success: false,
            message: 'Forbidden: Uploaded file does not belong to your participant account.',
          });
        }

        let parsedUrlPathname = '';
        try {
          parsedUrlPathname = new URL(String(blobUrl)).pathname.replace(/^\/+/, '');
        } catch {
          return res.status(400).json({ success: false, message: 'Invalid blob URL provided.' });
        }

        if (parsedUrlPathname !== cleanPathname) {
          return res.status(403).json({
            success: false,
            message: 'Blob URL and pathname ownership mismatch.',
          });
        }

        const meta = await getBlobMetadata(String(blobUrl));
        if (!meta || meta.size <= 0 || meta.size > MAX_PAPER_BYTES) {
          await deleteBlob(String(blobUrl)).catch(() => {});
          return res.status(400).json({
            success: false,
            message: 'Uploaded manuscript exceeds the 10 MB size limit or is empty.',
          });
        }

        const lowerName = (fileName || cleanPathname).toLowerCase();
        const isPdf = lowerName.endsWith('.pdf');
        const isDocx = lowerName.endsWith('.docx');
        if (!isPdf && !isDocx) {
          await deleteBlob(String(blobUrl)).catch(() => {});
          return res.status(400).json({
            success: false,
            message: 'Invalid file extension. Only PDF (.pdf) or DOCX (.docx) are accepted.',
          });
        }

        const privateBlob = await getPrivateBlobStream(String(blobUrl));
        if (!privateBlob?.stream) {
          return res.status(400).json({
            success: false,
            message: 'Could not read uploaded manuscript for security validation.',
          });
        }

        const headerBytes = await readMagicHeaderFromStream(privateBlob.stream);
        const validMagic = isPdf ? isPdfBuffer(headerBytes) : isDocxBuffer(headerBytes);
        if (!validMagic) {
          await deleteBlob(String(blobUrl)).catch(() => {});
          return res.status(400).json({
            success: false,
            message: 'File signature verification failed. Please upload a valid PDF or DOCX document.',
          });
        }

        fileUrl = String(blobUrl);
        fileNameStored = fileName ? String(fileName) : cleanPathname.split('/').pop() || 'manuscript';
        fileSizeStored = meta.size;
      } else if (fileName) {
        fileNameStored = fileName;
        fileSizeStored = fileSize ? Number(fileSize) : null;
      }

      await db.query(
        `INSERT INTO papers (
           id, delegate_id, track_id, track_name, title, abstract, keywords,
           file_name, file_path, file_size, status, screening_notes, similarity_score,
           idempotency_key, title_hash,
           created_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'SUBMITTED', $11, NULL, $12, $13, $14, $15)`,
        [
          paperId,
          delegateId,
          cleanTrackId,
          trackName,
          cleanTitle,
          resolvedAbstract,
          keywordsText,
          fileNameStored,
          fileUrl,
          fileSizeStored,
          screeningDefault,
          idempotencyKey || null,
          titleHash,
          now,
          now,
        ]
      );

      const userRes = await db.query('SELECT name, email, mobile FROM users WHERE id = $1', [delegateId]);
      const user = userRes.rows[0];
      const profileRes = await db.query(
        'SELECT institution, email, full_name FROM delegate_profiles WHERE delegate_id = $1',
        [delegateId]
      );
      const profile = profileRes.rows[0];

      const authorEmail = user?.email || profile?.email || req.user?.email;
      const authorName = user?.name || profile?.full_name || 'Delegate';

      await db.query(
        `INSERT INTO paper_authors (id, paper_id, name, email, affiliation, is_corresponding, is_presenting, author_order)
         VALUES ($1, $2, $3, $4, $5, 1, 1, 1)`,
        [
          `auth_${Date.now()}_1`,
          paperId,
          authorName,
          authorEmail || '',
          profile?.institution || 'Author Institution',
        ]
      );

      if (coAuthors) {
        let parsedAuthors: any[] = [];
        try {
          parsedAuthors = typeof coAuthors === 'string' ? JSON.parse(coAuthors) : coAuthors;
        } catch {
          parsedAuthors = [];
        }

        for (let idx = 0; idx < parsedAuthors.length; idx++) {
          const a = parsedAuthors[idx];
          if (a?.name && a?.email) {
            await db.query(
              `INSERT INTO paper_authors (id, paper_id, name, email, affiliation, is_corresponding, is_presenting, author_order)
               VALUES ($1, $2, $3, $4, $5, 0, $6, $7)`,
              [
                `auth_${Date.now()}_${idx + 2}`,
                paperId,
                a.name,
                a.email,
                a.affiliation || a.institution || 'Co-Author Affiliation',
                a.isPresenting || a.presentingInPerson ? 1 : 0,
                idx + 2,
              ]
            );
          }
        }
      }

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, 'DELEGATE', 'PAPER_SUBMITTED', $5, $6)`,
        [
          `audit_${Date.now()}`,
          now,
          delegateId,
          authorName,
          `Submitted manuscript ${paperId} under Track ${cleanTrackId}.`,
          req.ip || '127.0.0.1',
        ]
      );

      const savedPaperRes = await db.query('SELECT * FROM papers WHERE id = $1', [paperId]);
      const savedAuthorsRes = await db.query(
        'SELECT * FROM paper_authors WHERE paper_id = $1 ORDER BY author_order ASC',
        [paperId]
      );

      let mailResult: { success: boolean; error?: string } = { success: false };
      if (authorEmail) {
        mailResult = await sendMail('paper_submitted', {
          to: authorEmail,
          name: authorName,
          paperId,
          paperTitle: cleanTitle,
          trackId: cleanTrackId,
          trackName,
          submittedDate: new Date(now).toLocaleDateString('en-IN', { dateStyle: 'medium' }),
          dedupeKey: `paper_submitted:${paperId}`,
        });
      }

      res.status(201).json({
        success: true,
        message: `Paper submitted successfully. Your submission ID is ${paperId}.`,
        emailSent: mailResult.success,
        emailError: mailResult.error,
        paper: {
          ...(savedPaperRes.rows[0] || {}),
          authors: savedAuthorsRes.rows,
        },
      });
    } catch (error: any) {
      console.error('[PapersController.submitPaper Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to submit paper.' });
    }
  }

  /**
   * Get papers submitted by logged-in delegate
   */
  static async getMyPapers(req: AuthRequest, res: Response) {
    try {
      const delegateId = req.user?.userId;
      const papersRes = await db.query(
        'SELECT * FROM papers_visible WHERE delegate_id = $1 ORDER BY created_at DESC',
        [delegateId]
      );

      const withAuthors = await Promise.all(
        papersRes.rows.map(async (p) => {
          const authorsRes = await db.query(
            'SELECT * FROM paper_authors WHERE paper_id = $1 ORDER BY author_order ASC',
            [p.id]
          );
          return { ...p, authors: authorsRes.rows };
        })
      );

      res.json({
        success: true,
        papers: withAuthors,
      });
    } catch (error: any) {
      console.error('[PapersController.getMyPapers Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch papers.' });
    }
  }

  /**
   * List papers for Staff Admin
   */
  static async listPapers(req: AuthRequest, res: Response) {
    try {
      const { track, status, search } = req.query;

      let query = `
        SELECT p.*, u.name as author_name, u.email as author_email, dp.institution as author_institution
        FROM papers_visible p
        LEFT JOIN users u ON p.delegate_id = u.id
        LEFT JOIN delegate_profiles dp ON p.delegate_id = dp.delegate_id
        WHERE 1=1
      `;

      const params: any[] = [];

      if (track) {
        params.push(String(track).toUpperCase());
        query += ` AND p.track_id = $${params.length}`;
      }

      if (status) {
        params.push(normalizePaperStatus(String(status)));
        query += ` AND p.status = $${params.length}`;
      }

      if (search) {
        const term = `%${String(search)}%`;
        params.push(term, term, term);
        const idx = params.length;
        query += ` AND (p.title ILIKE $${idx - 2} OR p.id ILIKE $${idx - 1} OR u.name ILIKE $${idx})`;
      }

      query += ` ORDER BY p.created_at DESC`;

      const papersRes = await db.query(query, params);

      res.json({
        success: true,
        count: papersRes.rows.length,
        papers: papersRes.rows,
      });
    } catch (error: any) {
      console.error('[PapersController.listPapers Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to list papers.' });
    }
  }

  /**
   * Get single paper with authors
   */
  static async getPaper(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const paperRes = await db.query(
        `SELECT p.*, u.name as author_name, u.email as author_email, dp.institution as author_institution
         FROM papers_visible p
         LEFT JOIN users u ON p.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON p.delegate_id = dp.delegate_id
         WHERE p.id = $1`,
        [id]
      );
      const paper = paperRes.rows[0];

      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found.' });
      }

      if (req.user?.role === 'DELEGATE' && req.user.userId !== paper.delegate_id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      const authorsRes = await db.query(
        'SELECT * FROM paper_authors WHERE paper_id = $1 ORDER BY author_order ASC',
        [id]
      );

      res.json({
        success: true,
        paper: {
          ...paper,
          authors: authorsRes.rows,
        },
      });
    } catch (error: any) {
      console.error('[PapersController.getPaper Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch paper.' });
    }
  }

  /**
   * Update paper screening / reviewer decision (Staff Admin only + Email Author)
   */
  static async updateStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, screeningNotes, note, similarityScore } = req.body;
      const reviewNote = screeningNotes !== undefined ? screeningNotes : note;

      const normalizedStatus = normalizePaperStatus(status);
      const validStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'PEER_REVIEW', 'ACCEPTED', 'REVISE', 'REJECTED'];
      if (!normalizedStatus || !validStatuses.includes(normalizedStatus)) {
        return res.status(400).json({ success: false, message: 'Valid status required.' });
      }

      const paperRes = await db.query('SELECT * FROM papers WHERE id = $1', [id]);
      const paper = paperRes.rows[0];
      if (!paper) {
        return res.status(404).json({ success: false, message: 'Paper not found.' });
      }

      const now = new Date().toISOString();

      await db.query(
        `UPDATE papers SET
           status = $1,
           screening_notes = COALESCE($2, screening_notes),
           similarity_score = COALESCE($3, similarity_score),
           updated_at = $4
         WHERE id = $5`,
        [
          normalizedStatus,
          reviewNote || null,
          similarityScore !== undefined ? similarityScore : null,
          now,
          id,
        ]
      );

      await db.query(
        `INSERT INTO audit_logs (id, timestamp, user_id, user_name, role, action, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, 'PAPER_SCREENING_UPDATE', $6, $7)`,
        [
          `audit_${Date.now()}`,
          now,
          req.user?.userId || 'staff',
          req.user?.name || 'Staff Admin',
          req.user?.role || 'PAPER_COORDINATOR',
          `Updated status of paper ${id} to ${normalizedStatus}. Notes: ${reviewNote || 'None'}`,
          req.ip || '127.0.0.1',
        ]
      );

      const updatedRes = await db.query('SELECT * FROM papers WHERE id = $1', [id]);
      const updated = updatedRes.rows[0];

      const authorRes = await db.query(
        `SELECT u.email, u.name, dp.email as profile_email, dp.full_name as profile_name
         FROM users u
         LEFT JOIN delegate_profiles dp ON dp.delegate_id = u.id
         WHERE u.id = $1`,
        [updated.delegate_id]
      );
      const authorRow = authorRes.rows[0];
      const authorEmail = authorRow?.email || authorRow?.profile_email;
      const authorName = authorRow?.name || authorRow?.profile_name || 'Delegate';

      let mailResult: { success: boolean; error?: string } = { success: false };
      if (authorEmail) {
        mailResult = await sendMail('paper_review', {
          to: authorEmail,
          name: authorName,
          paperId: id,
          paperTitle: updated.title,
          trackId: updated.track_id,
          trackName: updated.track_name,
          reviewStatus: normalizedStatus,
          reviewComments:
            reviewNote || 'Your paper review decision has been updated by the committee.',
        });
      }

      res.json({
        success: true,
        message: `Paper status updated to ${normalizedStatus}.`,
        emailSent: mailResult.success,
        emailError: mailResult.error,
        paper: updated,
      });
    } catch (error: any) {
      console.error('[PapersController.updateStatus Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to update paper status.' });
    }
  }

  /**
   * Public paper review status lookup by Paper ID (no private email/file exposed)
   */
  static async getPublicStatus(req: AuthRequest, res: Response) {
    try {
      const cleanId = decodeURIComponent(req.params.id || '').trim().toUpperCase();
      if (!cleanId) {
        return res.status(400).json({ success: false, message: 'Paper ID is required.' });
      }
      const paperRes = await db.query(
        `SELECT p.id, p.track_id, p.track_name, p.title, p.keywords, p.status, p.screening_notes,
                p.created_at, p.updated_at, u.name as author_name, dp.institution as author_institution
         FROM papers_visible p
         LEFT JOIN users u ON p.delegate_id = u.id
         LEFT JOIN delegate_profiles dp ON p.delegate_id = dp.delegate_id
         WHERE UPPER(p.id) = $1
         LIMIT 1`,
        [cleanId]
      );
      if (paperRes.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Paper ID not found.' });
      }
      res.json({ success: true, paper: paperRes.rows[0] });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to lookup paper status.' });
    }
  }

  /**
   * Download manuscript file
   */
  static async downloadFile(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const paperRes = await db.query('SELECT * FROM papers WHERE id = $1', [id]);
      const paper = paperRes.rows[0];

      if (!paper || !paper.file_path) {
        return res.status(404).json({ success: false, message: 'Manuscript file not found.' });
      }

      if (req.user?.role === 'DELEGATE' && req.user.userId !== paper.delegate_id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }

      // Serve from private Vercel Blob (streamed only after owner/admin auth check) or legacy local path
      if (String(paper.file_path).startsWith('http')) {
        const privateBlob = await getPrivateBlobStream(paper.file_path);
        if (!privateBlob?.stream) {
          return res.status(404).json({ success: false, message: 'Manuscript file not found in private storage.' });
        }
        const downloadName = paper.file_name || `${id}-manuscript.pdf`;
        res.setHeader('Content-Type', privateBlob.blob.contentType || 'application/octet-stream');
        res.setHeader('Content-Disposition', `attachment; filename="${downloadName.replace(/"/g, '')}"`);
        res.setHeader('Cache-Control', 'private, no-store');
        Readable.fromWeb(privateBlob.stream as any).pipe(res);
        return;
      }

      if (!fs.existsSync(paper.file_path)) {
        return res.status(404).json({ success: false, message: 'File not found on storage disk.' });
      }

      res.download(paper.file_path, paper.file_name || `${id}-manuscript.pdf`);
    } catch (error: any) {
      console.error('[PapersController.downloadFile Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to download manuscript.' });
    }
  }
}
