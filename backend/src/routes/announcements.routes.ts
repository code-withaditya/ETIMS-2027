import { Router } from 'express';
import { AnnouncementsController } from '../controllers/announcements.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// Public endpoints
router.get('/', AnnouncementsController.getAll);
router.get('/ticker', AnnouncementsController.getTicker);

// Staff Admin endpoints
router.post('/', requireAuth, requireStaff, AnnouncementsController.create);
router.put('/:id', requireAuth, requireStaff, AnnouncementsController.update);
router.delete('/:id', requireAuth, requireStaff, AnnouncementsController.delete);

export default router;
