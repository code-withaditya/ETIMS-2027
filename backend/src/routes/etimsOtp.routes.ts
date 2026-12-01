import { Router } from 'express';
import { EtimsOtpController } from '../controllers/etimsOtp.controller';

const router = Router();

router.post('/etims/send-otp', EtimsOtpController.sendOtp);
router.post('/etims/verify-otp', EtimsOtpController.verifyOtp);

export default router;
