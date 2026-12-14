import { Router } from 'express';
import { VolunteersController } from '../controllers/volunteers.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/approved', VolunteersController.listPublicApproved);
router.post('/register', VolunteersController.register);
router.post('/login', VolunteersController.login);

router.get('/hospitality', requireAuth, VolunteersController.getHospitalityGuests);
router.post('/hospitality', requireAuth, requireStaff, VolunteersController.createHospitalityGuest);
router.patch('/hospitality/:id/receive', requireAuth, VolunteersController.markGuestReceived);
router.post('/avit', requireAuth, VolunteersController.createAvItRequest);
router.patch('/avit/:id/status', requireAuth, VolunteersController.updateAvItStatus);
router.post('/sessions', requireAuth, requireStaff, VolunteersController.createSession);
router.patch('/sessions/:id/status', requireAuth, VolunteersController.updateSessionStatus);
router.get('/helpdesk/queries', requireAuth, VolunteersController.getHelpdeskQueries);
router.post('/helpdesk/queries', requireAuth, VolunteersController.createHelpdeskQuery);
router.patch('/helpdesk/queries/:id/resolve', requireAuth, VolunteersController.resolveHelpdeskQuery);
router.patch('/:id/approve', requireAuth, requireStaff, VolunteersController.approve);
router.patch('/:id/reject', requireAuth, requireStaff, VolunteersController.reject);
router.post('/:id/reset-password', requireAuth, requireStaff, VolunteersController.resetPassword);

export default router;
