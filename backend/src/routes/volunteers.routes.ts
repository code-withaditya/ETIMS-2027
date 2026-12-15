import { Router } from 'express';
import multer from 'multer';
import { VolunteersController } from '../controllers/volunteers.controller';
import { requireAuth, requireStaff, requireApprovedVolunteer } from '../middleware/auth.middleware';

const router = Router();
const uploadPhotoMulter = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Public routes
router.get('/approved', VolunteersController.listPublicApproved);
router.post('/register', VolunteersController.register);
router.post('/login', VolunteersController.login);

// Authenticated volunteer profile & general duty endpoints (approved volunteers or staff)
router.get('/me', requireAuth, requireApprovedVolunteer(), VolunteersController.getMyProfile);
router.get('/extras', requireAuth, requireApprovedVolunteer(), VolunteersController.getExtras);
router.post('/extras', requireAuth, requireApprovedVolunteer(), VolunteersController.createExtraItem);
router.post('/queries', requireAuth, requireApprovedVolunteer(), VolunteersController.createVolunteerQuery);
router.post('/sos', requireAuth, requireApprovedVolunteer(), VolunteersController.createSosAlert);
router.patch('/sos/:id/status', requireAuth, requireApprovedVolunteer(), VolunteersController.updateSosStatus);

// Duty-scoped endpoints
router.get('/helpdesk/search', requireAuth, requireApprovedVolunteer(['registration', 'helpdesk']), VolunteersController.helpdeskSearch);
router.get('/helpdesk/queries', requireAuth, requireApprovedVolunteer(['registration', 'helpdesk']), VolunteersController.getHelpdeskQueries);
router.post('/helpdesk/queries', requireAuth, requireApprovedVolunteer(['registration', 'helpdesk']), VolunteersController.createHelpdeskQuery);
router.patch('/helpdesk/queries/:id/resolve', requireAuth, requireApprovedVolunteer(['registration', 'helpdesk']), VolunteersController.resolveHelpdeskQuery);

router.get('/sessions', requireAuth, requireApprovedVolunteer(['hall', 'session']), VolunteersController.getSessions);
router.post('/sessions', requireAuth, requireStaff, VolunteersController.createSession);
router.patch('/sessions/:id/status', requireAuth, requireApprovedVolunteer(['hall', 'session']), VolunteersController.updateSessionStatus);

router.get('/avit', requireAuth, requireApprovedVolunteer(['av', 'it']), VolunteersController.getAvItRequests);
router.post('/avit', requireAuth, requireApprovedVolunteer(['av', 'it']), VolunteersController.createAvItRequest);
router.patch('/avit/:id/status', requireAuth, requireApprovedVolunteer(['av', 'it']), VolunteersController.updateAvItStatus);

router.get('/hospitality', requireAuth, requireApprovedVolunteer(['hospitality', 'guest']), VolunteersController.getHospitalityGuests);
router.post('/hospitality', requireAuth, requireStaff, VolunteersController.createHospitalityGuest);
router.patch('/hospitality/:id/receive', requireAuth, requireApprovedVolunteer(['hospitality', 'guest']), VolunteersController.markGuestReceived);

router.get('/photos', requireAuth, requireApprovedVolunteer(['photo', 'outreach']), VolunteersController.getPhotos);
router.post('/photos', requireAuth, requireApprovedVolunteer(['photo', 'outreach']), uploadPhotoMulter.single('photo'), VolunteersController.uploadPhoto);

// Staff-only admin routes
router.get('/', requireAuth, requireStaff, VolunteersController.listAll);
router.patch('/queries/:id/reply', requireAuth, requireStaff, VolunteersController.replyVolunteerQuery);
router.post('/notices', requireAuth, requireStaff, VolunteersController.createVolunteerNotice);
router.put('/notices/:id', requireAuth, requireStaff, VolunteersController.updateVolunteerNotice);
router.delete('/notices/:id', requireAuth, requireStaff, VolunteersController.deleteVolunteerNotice);
router.patch('/photos/:id/status', requireAuth, requireStaff, VolunteersController.updatePhotoStatus);
router.patch('/:id/approve', requireAuth, requireStaff, VolunteersController.approve);
router.patch('/:id/reject', requireAuth, requireStaff, VolunteersController.reject);
router.post('/:id/reset-password', requireAuth, requireStaff, VolunteersController.resetPassword);

export default router;
