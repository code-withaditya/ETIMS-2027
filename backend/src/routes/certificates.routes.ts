import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { CertificatesController } from '../controllers/certificates.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

const verifyCertLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Allows many attendees scanning from the same college Wi-Fi NAT
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    valid: false,
    message: 'Too many certificate verification requests. Please wait a few minutes and try again.',
  },
});

router.get('/config', CertificatesController.getConfig);
router.get('/verify/:id', verifyCertLimiter, CertificatesController.verifyCertificate);
router.post('/issue', requireAuth, CertificatesController.issueCertificate);

router.put('/categories', requireAuth, requireStaff, CertificatesController.saveCategories);
router.put('/awards', requireAuth, requireStaff, CertificatesController.saveAwards);

export default router;
