import { Router } from 'express';
import { twoFactorController } from '../controllers/TwoFactorController';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

router.use(authenticate);
router.use(authorize('admin')); // Only admins can use 2FA

router.post('/generate-secret', twoFactorController.generateSecret);
router.post('/enable', twoFactorController.enable);
router.post('/disable', twoFactorController.disable);
router.post('/backup-codes', twoFactorController.generateBackupCodes);

export default router;
