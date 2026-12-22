import { Router } from 'express';
import { CheckinController } from '../controllers/checkin.controller';
import { requireAuth, requireStaff, requireApprovedVolunteer } from '../middleware/auth.middleware';

const router = Router();

// Staff & Authorized Volunteer Gate Scanner endpoints (undo restricted to Staff only)
router.post('/scan', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'badge', 'registration']), CheckinController.scanCheckin);
router.post('/undo', requireAuth, requireStaff, CheckinController.undoCheckin);
router.get('/stats', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'badge', 'registration']), CheckinController.getStats);

// Meal / Food QR Scanner endpoints (controlled by admin registration_form_config.meal.mealQrEnabled)
router.post('/meal-scan', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'hospitality', 'guest', 'registration', 'helpdesk']), CheckinController.scanMealQr);
router.get('/meal-stats', requireAuth, requireApprovedVolunteer(['check-in', 'checkin', 'hospitality', 'guest', 'registration', 'helpdesk']), CheckinController.getMealStats);

export default router;
