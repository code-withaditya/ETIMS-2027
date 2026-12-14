import { Router } from 'express';
import { VolunteersController } from '../controllers/volunteers.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/', requireAuth, requireStaff, VolunteersController.listAll);
router.get('/approved', VolunteersController.listPublicApproved);
router.post('/register', VolunteersController.register);
router.post('/login', VolunteersController.login);
router.get('/me', requireAuth, VolunteersController.getMyProfile);

import multer from 'multer';
const uploadPhotoMulter = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/extras', requireAuth, VolunteersController.getExtras);
router.post('/extras', requireAuth, VolunteersController.createExtraItem);
router.post('/queries', requireAuth, VolunteersController.createVolunteerQuery);
router.patch('/queries/:id/reply', requireAuth, requireStaff, VolunteersController.replyVolunteerQuery);
router.post('/sos', requireAuth, VolunteersController.createSosAlert);
router.patch('/sos/:id/status', requireAuth, VolunteersController.updateSosStatus);
router.post('/notices', requireAuth, requireStaff, VolunteersController.createVolunteerNotice);
router.put('/notices/:id', requireAuth, requireStaff, VolunteersController.updateVolunteerNotice);
router.delete('/notices/:id', requireAuth, requireStaff, VolunteersController.deleteVolunteerNotice);
router.post('/photos', requireAuth, uploadPhotoMulter.single('photo'), VolunteersController.uploadPhoto);
router.patch('/photos/:id/status', requireAuth, requireStaff, VolunteersController.updatePhotoStatus);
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
