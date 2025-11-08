import { Router } from 'express';
import { exportController } from '../controllers/ExportController';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.post('/zip', exportController.exportToZip);
router.get('/csv', exportController.exportToCSV);
router.get('/excel', exportController.exportToExcel);

export default router;
