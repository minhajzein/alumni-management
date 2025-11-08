import { Router } from 'express';
import { profileController } from '../controllers/ProfileController';
import { authenticate } from '../middleware/auth';

const router: Router = Router();

router.use(authenticate);

router.post('/upload', profileController.uploadProfilePicture);
router.get('/me', profileController.getProfilePicture);
router.get('/:userId', profileController.getProfilePicture);

export default router;
