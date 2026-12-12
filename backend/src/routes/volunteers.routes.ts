import { Router } from 'express';
import { VolunteersController } from '../controllers/volunteers.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/approved', VolunteersController.listPublicApproved);
router.post('/register', VolunteersController.register);
router.post('/login', VolunteersController.login);

router.get('/', requireAuth, requireStaff, VolunteersController.listAll);
router.patch('/:id/approve', requireAuth, requireStaff, VolunteersController.approve);
router.patch('/:id/reject', requireAuth, requireStaff, VolunteersController.reject);
router.post('/:id/reset-password', requireAuth, requireStaff, VolunteersController.resetPassword);

export default router;
