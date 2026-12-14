import { Router } from 'express';
import { VolunteersController } from '../controllers/volunteers.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/approved', VolunteersController.listPublicApproved);
router.post('/register', VolunteersController.register);
router.post('/login', VolunteersController.login);

router.get('/helpdesk/search', requireAuth, VolunteersController.helpdeskSearch);
router.get('/helpdesk/queries', requireAuth, VolunteersController.getHelpdeskQueries);
router.post('/helpdesk/queries', requireAuth, VolunteersController.createHelpdeskQuery);
router.patch('/helpdesk/queries/:id/resolve', requireAuth, VolunteersController.resolveHelpdeskQuery);
router.patch('/:id/approve', requireAuth, requireStaff, VolunteersController.approve);
router.patch('/:id/reject', requireAuth, requireStaff, VolunteersController.reject);
router.post('/:id/reset-password', requireAuth, requireStaff, VolunteersController.resetPassword);

export default router;
