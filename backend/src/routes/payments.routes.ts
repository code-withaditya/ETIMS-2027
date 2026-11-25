import { Router } from 'express';
import { PaymentsController } from '../controllers/payments.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

// Delegate routes
router.post('/calculate', PaymentsController.calculateFee);
router.post('/initiate', requireAuth, PaymentsController.initiatePayment);
router.post('/verify', requireAuth, PaymentsController.verifyPayment);
router.get('/my', requireAuth, PaymentsController.getMyRegistration);

// Staff Admin routes
router.get('/', requireAuth, requireStaff, PaymentsController.listRegistrations);

export default router;
