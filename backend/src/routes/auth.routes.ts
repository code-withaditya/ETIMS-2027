import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

router.post('/staff-login', AuthController.staffLogin);
router.post('/delegate-signup', AuthController.delegateSignup);
router.post('/delegate-login', AuthController.delegateLogin);
router.post('/send-otp', AuthController.requestOtp);
router.post('/request-otp', AuthController.requestOtp);
router.post('/forgot-password', AuthController.requestPasswordResetOtp);
router.post('/verify-otp', AuthController.checkOtp);
router.post('/reset-password', AuthController.resetPassword);
router.get('/me', requireAuth, AuthController.me);
router.post('/totp/setup', requireAuth, AuthController.setupTotp);
router.post('/totp/enable', requireAuth, AuthController.enableTotp);
router.post('/totp/disable', requireAuth, AuthController.disableTotp);
router.get('/totp/status', requireAuth, AuthController.getTotpStatus);

export default router;
