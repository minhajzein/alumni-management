import { Response, NextFunction } from 'express';
import { resumeService } from '../services/ResumeService';
import { AuthenticatedRequest } from '../types';
import { resumeUpload } from '../config/s3';
import { uploadRateLimiter } from '../middleware/rateLimiter';

export class ResumeController {
  async upload(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    const upload = resumeUpload.single('resume');

    upload(req, res, async (err) => {
      if (err) {
        return next(err);
      }

      try {
        const userId = req.user?.id;
        const isAdmin = req.user?.role === 'admin';
        if (!userId) {
          return next(new Error('User not authenticated'));
        }

        const file = req.file as Express.Multer.File & { location?: string; key?: string };
        if (!file) {
          return next(new Error('No file uploaded'));
        }

        const metadata = {
          department: req.body.department,
          yearOfPassing: req.body.yearOfPassing ? parseInt(req.body.yearOfPassing, 10) : undefined,
          skills: req.body.skills ? JSON.parse(req.body.skills) : undefined,
        };

        const resume = await resumeService.createResume(userId, file, metadata);

        const resumeId = resume._id?.toString?.();
        if (!resumeId) {
          throw new Error('Resume ID is undefined after upload');
        }

        const downloadUrl = await resumeService.getDownloadUrl(resumeId, userId, isAdmin);

        res.status(201).json({
          success: true,
          data: {
            resume: {
              id: resumeId,
              fileName: resume.fileName,
              originalName: resume.originalName,
              fileSize: resume.fileSize,
              uploadDate: resume.uploadDate,
              metadata: resume.metadata,
            },
            downloadUrl,
          },
        });
      } catch (error) {
        next(error);
      }
    });
  }

  async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User not authenticated'));
      }

      const pagination = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as string,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      };

      const result = await resumeService.getUserResumes(userId, pagination);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const isAdmin = req.user?.role === 'admin';
      const resumeId = req.params.id;
      console.log('Getting resume by ID:', resumeId);
      const resume = await resumeService.getResumeById(resumeId, userId || '', isAdmin);

      res.json({
        success: true,
        data: { resume },
      });
    } catch (error) {
      next(error);
    }
  }

  async download(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const isAdmin = req.user?.role === 'admin';
      const resumeId = req.params.id;
      const downloadUrl = await resumeService.getDownloadUrl(resumeId, userId || '', isAdmin);

      res.json({
        success: true,
        data: {
          downloadUrl,
          expiresIn: 3600, // 1 hour
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const isAdmin = req.user?.role === 'admin';
      const resumeId = req.params.id;

      await resumeService.deleteResume(resumeId, userId || '', isAdmin);

      res.json({
        success: true,
        message: 'Resume deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const isAdmin = req.user?.role === 'admin';
      const resumeId = req.params.id;

      const updateData = {
        department: req.body.department,
        yearOfPassing: req.body.yearOfPassing ? parseInt(req.body.yearOfPassing, 10) : undefined,
        skills: req.body.skills,
      };

      const resume = await resumeService.updateResume(resumeId, userId || '', updateData, isAdmin);

      res.json({
        success: true,
        data: { resume },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = {
        department: req.query.department as string,
        yearOfPassing: req.query.yearOfPassing
          ? parseInt(req.query.yearOfPassing as string, 10)
          : undefined,
        search: req.query.search as string,
      };

      const pagination = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as string,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      };

      const result = await resumeService.getAllResumes(filters, pagination);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteMultiple(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.id;
      const isAdmin = req.user?.role === 'admin';
      const resumeIds = req.body.ids as string[];

      if (!Array.isArray(resumeIds) || resumeIds.length === 0) {
        return next(new Error('Invalid resume IDs'));
      }

      await resumeService.deleteMultipleResumes(resumeIds, userId || '', isAdmin);

      res.json({
        success: true,
        message: `${resumeIds.length} resume(s) deleted successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  async getStatistics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await resumeService.getStatistics();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const resumeController = new ResumeController();
