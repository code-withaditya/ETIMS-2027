import { Router } from 'express';
import { DelegatesController } from '../controllers/delegates.controller';
import { requireAuth, requireRole, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// Delegate personal routes
router.get('/profile', requireAuth, DelegatesController.getMyProfile);
router.post('/profile', requireAuth, DelegatesController.saveProfile);

// Staff Admin routes
router.get('/', requireAuth, requireStaff, DelegatesController.listDelegates);
router.get('/accommodation', requireAuth, requireStaff, DelegatesController.listAccommodationRequests);
router.post('/:id/accommodation', requireAuth, requireStaff, DelegatesController.decideAccommodation);
router.get('/export', requireAuth, requireStaff, DelegatesController.exportCsv);
router.get('/:id', requireAuth, requireStaff, DelegatesController.getDelegateDetails);
router.delete('/:id', requireAuth, requireRole('SUPER_ADMIN'), DelegatesController.deleteDelegate);

export default router;
