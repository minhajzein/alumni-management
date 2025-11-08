import { Router } from 'express';
import { resumeController } from '../controllers/ResumeController';
import { authenticate, authorize } from '../middleware/auth';
import { uploadRateLimiter } from '../middleware/rateLimiter';

const router: Router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/resumes/upload:
 *   post:
 *     summary: Upload a resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - resume
 *             properties:
 *               resume:
 *                 type: string
 *                 format: binary
 *               department:
 *                 type: string
 *               yearOfPassing:
 *                 type: number
 *               skills:
 *                 type: string
 *     responses:
 *       201:
 *         description: Resume uploaded successfully
 *       400:
 *         description: Validation error
 */
router.post('/upload', uploadRateLimiter, resumeController.upload);

/**
 * @swagger
 * /api/resumes/list:
 *   get:
 *     summary: List user's resumes
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of resumes
 */
router.get('/list', resumeController.list);

/**
 * @swagger
 * /api/resumes/{id}:
 *   get:
 *     summary: Get resume by ID
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resume details
 *       404:
 *         description: Resume not found
 */
router.get('/:id', resumeController.getById);

/**
 * @swagger
 * /api/resumes/{id}/download:
 *   get:
 *     summary: Get download URL for resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pre-signed download URL
 */
router.get('/:id/download', resumeController.download);

/**
 * @swagger
 * /api/resumes/{id}:
 *   delete:
 *     summary: Delete a resume
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resume deleted successfully
 */
router.delete('/:id', resumeController.delete);

/**
 * @swagger
 * /api/resumes/{id}:
 *   put:
 *     summary: Update resume metadata
 *     tags: [Resumes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               department:
 *                 type: string
 *               yearOfPassing:
 *                 type: number
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Resume updated successfully
 */
router.put('/:id', resumeController.update);

// Admin routes
/**
 * @swagger
 * /api/resumes/admin/all:
 *   get:
 *     summary: Get all resumes (Admin only)
 *     tags: [Resumes, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all resumes
 *       403:
 *         description: Admin access required
 */
router.get('/admin/all', authorize('admin'), resumeController.getAll);

/**
 * @swagger
 * /api/resumes/admin/delete-multiple:
 *   post:
 *     summary: Delete multiple resumes (Admin only)
 *     tags: [Resumes, Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Resumes deleted successfully
 */
router.post('/admin/delete-multiple', authorize('admin'), resumeController.deleteMultiple);

/**
 * @swagger
 * /api/resumes/admin/statistics:
 *   get:
 *     summary: Get resume statistics (Admin only)
 *     tags: [Resumes, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics data
 */
router.get('/admin/statistics', authorize('admin'), resumeController.getStatistics);

export default router;
