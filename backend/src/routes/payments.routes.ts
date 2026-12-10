import { Router } from 'express';
import { PaymentsController } from '../controllers/payments.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';
import { uploadPaymentProof } from '../middleware/paymentUpload.middleware';

const router = Router();

// Delegate routes
router.post('/calculate', PaymentsController.calculateFee);
router.post('/initiate', requireAuth, uploadPaymentProof.single('screenshot'), PaymentsController.initiatePayment);
router.post('/verify', requireAuth, requireStaff, PaymentsController.verifyPayment);
router.post('/reject', requireAuth, requireStaff, PaymentsController.rejectPayment);
router.get('/my', requireAuth, PaymentsController.getMyRegistration);

// Delegate & Staff Receipt routes
router.get('/receipt/:registrationId', requireAuth, PaymentsController.getReceiptPdf);
router.post('/resend-receipt', requireAuth, requireStaff, PaymentsController.resendReceiptEmail);

// Staff Admin routes
router.get('/', requireAuth, requireStaff, PaymentsController.listRegistrations);

export default router;
