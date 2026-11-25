import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/staff-login', AuthController.staffLogin);
router.post('/delegate-signup', AuthController.delegateSignup);
router.post('/delegate-login', AuthController.delegateLogin);
router.post('/send-otp', AuthController.requestOtp);
router.post('/verify-otp', AuthController.checkOtp);
router.post('/reset-password', AuthController.resetPassword);
router.get('/me', requireAuth, AuthController.me);

export default router;
