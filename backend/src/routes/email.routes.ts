import { Router } from 'express';
import { EmailController } from '../controllers/email.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// All email center routes require staff/admin auth
router.post('/send', requireAuth, requireStaff, EmailController.sendTypedEmail);
router.get('/logs', requireAuth, requireStaff, EmailController.getEmailLogs);
router.post('/broadcast', requireAuth, requireStaff, EmailController.broadcastEmail);
router.get('/broadcasts', requireAuth, requireStaff, EmailController.getBroadcastHistory);

router.get('/inquiries', requireAuth, requireStaff, EmailController.getInbox);
router.get('/imap-inbox', requireAuth, requireStaff, EmailController.getImapInbox);
router.post('/inquiries', EmailController.createInquiry); // Public endpoint for contact form / delegate inquiries
router.post('/inquiries/:id/reply', requireAuth, requireStaff, EmailController.replyInquiry);
router.patch('/inquiries/:id/status', requireAuth, requireStaff, EmailController.updateInquiryStatus);

export default router;
