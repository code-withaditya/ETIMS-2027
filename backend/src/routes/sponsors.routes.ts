import { Router } from 'express';
import { SponsorsController } from '../controllers/sponsors.controller';
import { requireAuth, requireStaff } from '../middleware/auth.middleware';

const router = Router();

router.get('/', SponsorsController.list);
router.post('/', requireAuth, requireStaff, SponsorsController.create);
router.put('/:id', requireAuth, requireStaff, SponsorsController.update);
router.delete('/:id', requireAuth, requireStaff, SponsorsController.remove);

export default router;
