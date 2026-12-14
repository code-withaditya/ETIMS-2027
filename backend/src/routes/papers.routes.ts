import { Router } from 'express';
import { PapersController } from '../controllers/papers.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';
import { uploadManuscript } from '../middleware/upload.middleware';

const router = Router();

// Public status lookup (non-sensitive fields only)
router.get('/public/:id', PapersController.getPublicStatus);

// Delegate routes
router.post('/upload-token', requireAuth, PapersController.createUploadToken);
router.post('/', requireAuth, uploadManuscript.single('manuscript'), PapersController.submitPaper);
router.get('/my', requireAuth, PapersController.getMyPapers);
router.get('/:id', requireAuth, PapersController.getPaper);
router.get('/:id/download', requireAuth, PapersController.downloadFile);
router.get('/:id/file', requireAuth, PapersController.downloadFile);

// Staff Admin routes
router.get('/', requireAuth, requireStaff, PapersController.listPapers);
router.patch('/:id/status', requireAuth, requireStaff, PapersController.updateStatus);

export default router;
