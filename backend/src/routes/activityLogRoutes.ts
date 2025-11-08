import { Router } from 'express';
import { activityLogController } from '../controllers/ActivityLogController';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/', activityLogController.getLogs);

export default router;
