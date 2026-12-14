import { Router } from 'express';
import { CheckinController } from '../controllers/checkin.controller';
import { requireAuth, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Staff & Volunteer Gate Scanner endpoints
router.post('/scan', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN', 'STAFF', 'VOLUNTEER'), CheckinController.scanCheckin);
router.post('/undo', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN', 'STAFF', 'VOLUNTEER'), CheckinController.undoCheckin);
router.get('/stats', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN', 'STAFF', 'VOLUNTEER'), CheckinController.getStats);

export default router;
