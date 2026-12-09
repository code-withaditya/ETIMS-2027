import { Router } from 'express';
import { DatesFeesController } from '../controllers/datesFees.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// Milestones
router.get('/milestones', DatesFeesController.getMilestones);
router.post('/milestones', requireAuth, requireStaff, DatesFeesController.addMilestone);
router.put('/milestones/bulk', requireAuth, requireStaff, DatesFeesController.bulkSaveMilestones);
router.put('/milestones/:id', requireAuth, requireStaff, DatesFeesController.updateMilestone);
router.delete('/milestones/:id', requireAuth, requireStaff, DatesFeesController.deleteMilestone);
router.post('/milestones/reset', requireAuth, requireStaff, DatesFeesController.resetMilestones);

// Fees
router.get('/fees', DatesFeesController.getFees);
router.put('/fees/bulk', requireAuth, requireStaff, DatesFeesController.bulkSaveFees);
router.put('/fees/:id', requireAuth, requireStaff, DatesFeesController.updateFee);
router.post('/fees/reset', requireAuth, requireStaff, DatesFeesController.resetFees);

export default router;
