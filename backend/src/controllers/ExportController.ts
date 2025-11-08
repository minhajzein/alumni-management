import { Response, NextFunction } from 'express';
import { exportService } from '../services/ExportService';
import { AuthenticatedRequest } from '../types';

export class ExportController {
  async exportToZip(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const resumeIds = req.body.resumeIds as string[];

      if (!Array.isArray(resumeIds) || resumeIds.length === 0) {
        return next(new Error('Resume IDs array required'));
      }

      const zipBuffer = await exportService.exportToZip(resumeIds);

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename=resumes.zip');
      res.send(zipBuffer);
    } catch (error) {
      next(error);
    }
  }

  async exportToCSV(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const csvContent = await exportService.exportToCSV();

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=resumes.csv');
      res.send(csvContent);
    } catch (error) {
      next(error);
    }
  }

  async exportToExcel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const excelBuffer = await exportService.exportToExcel();

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=resumes.xlsx');
      res.send(excelBuffer);
    } catch (error) {
      next(error);
    }
  }
}

export const exportController = new ExportController();

