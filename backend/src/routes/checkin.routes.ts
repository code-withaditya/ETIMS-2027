import { Router } from 'express';
import { CheckinController } from '../controllers/checkin.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// Staff Gate Scanner endpoints
router.post('/scan', requireAuth, requireStaff, CheckinController.scanCheckin);
router.post('/undo', requireAuth, requireStaff, CheckinController.undoCheckin);
router.get('/stats', requireAuth, requireStaff, CheckinController.getStats);

export default router;
