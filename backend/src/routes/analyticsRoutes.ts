import { Router } from 'express';
import { analyticsController } from '../controllers/AnalyticsController';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All routes require authentication
router.use(authenticate);

// Admin routes
router.get('/statistics', authorize('admin'), analyticsController.getStatistics);
router.get('/departments', authorize('admin'), analyticsController.getDepartmentStats);
router.get('/years', authorize('admin'), analyticsController.getYearStats);
router.get('/search', authorize('admin'), analyticsController.searchResumes);

export default router;
