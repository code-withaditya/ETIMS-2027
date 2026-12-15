import { Router } from 'express';
import { CheckinController } from '../controllers/checkin.controller';
import { requireAuth, requireStaff, requireApprovedVolunteer } from '../middleware/auth.middleware';

const router = Router();

// Staff & Authorized Volunteer Gate Scanner endpoints (undo restricted to Staff only)
router.post('/scan', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'badge', 'registration']), CheckinController.scanCheckin);
router.post('/undo', requireAuth, requireStaff, CheckinController.undoCheckin);
router.get('/stats', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'badge', 'registration']), CheckinController.getStats);

export default router;
