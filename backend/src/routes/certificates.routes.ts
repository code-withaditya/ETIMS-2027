import { Router } from 'express';
import { CertificatesController } from '../controllers/certificates.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/config', CertificatesController.getConfig);
router.get('/verify/:id', CertificatesController.verifyCertificate);
router.post('/issue', requireAuth, CertificatesController.issueCertificate);

router.put('/categories', requireAuth, requireStaff, CertificatesController.saveCategories);
router.put('/awards', requireAuth, requireStaff, CertificatesController.saveAwards);

export default router;
