import { Router } from 'express';
import { AuditController } from '../controllers/audit.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/', requireAuth, requireStaff, AuditController.getLogs);
router.get('/export', requireAuth, requireStaff, AuditController.exportCsv);

export default router;
