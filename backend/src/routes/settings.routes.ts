import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/public', SettingsController.getPublicSettings);
router.get('/:key', SettingsController.getSetting);
router.put('/:key', requireAuth, requireStaff, SettingsController.upsertSetting);

export default router;
