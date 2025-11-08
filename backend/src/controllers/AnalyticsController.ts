import { Response, NextFunction } from 'express';
import { resumeRepository } from '../repositories/ResumeRepository';
import { AuthenticatedRequest } from '../types';
import { s3Service } from '../services/S3Service';

export class AnalyticsController {
  async getStatistics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await resumeRepository.getStatistics();

      // Calculate S3 storage metrics
      const totalStorage = stats.totalStorage || 0;
      const storageInGB = totalStorage / (1024 * 1024 * 1024);
      const estimatedCost = storageInGB * 0.023; // S3 Standard storage cost per GB/month (approximate)

      res.json({
        success: true,
        data: {
          ...stats,
          storage: {
            totalBytes: totalStorage,
            totalGB: parseFloat(storageInGB.toFixed(4)),
            estimatedMonthlyCost: parseFloat(estimatedCost.toFixed(4)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getDepartmentStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await resumeRepository.getStatistics();
      res.json({
        success: true,
        data: stats.byDepartment,
      });
    } catch (error) {
      next(error);
    }
  }

  async getYearStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await resumeRepository.getStatistics();
      res.json({
        success: true,
        data: stats.byYear,
      });
    } catch (error) {
      next(error);
    }
  }

  async searchResumes(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const searchTerm = req.query.q as string;
      const department = req.query.department as string;
      const yearOfPassing = req.query.yearOfPassing ? parseInt(req.query.yearOfPassing as string, 10) : undefined;

      const filters = {
        search: searchTerm,
        department,
        yearOfPassing,
      };

      const pagination = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        sortBy: req.query.sortBy as string,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      };

      const result = await resumeRepository.findAll(filters, pagination);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const analyticsController = new AnalyticsController();

