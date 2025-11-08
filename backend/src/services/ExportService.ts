import archiver from 'archiver';
import ExcelJS from 'exceljs';
import mongoose from 'mongoose';
import { s3Service } from './S3Service';
import { resumeRepository } from '../repositories/ResumeRepository';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';

export class ExportService {
  private toObjectIdString(id: unknown): string {
    if (typeof id === 'string') {
      return id;
    }

    if (id instanceof mongoose.Types.ObjectId) {
      return id.toString();
    }

    if (id && typeof id === 'object' && 'toString' in id && typeof (id as { toString: () => string }).toString === 'function') {
      const value = (id as { toString: () => string }).toString();
      if (mongoose.Types.ObjectId.isValid(value)) {
        return value;
      }
    }

    return '';
  }

  async exportToZip(resumeIds: string[]): Promise<Buffer> {
    try {
      const resumes = await Promise.all(
        resumeIds.map((id) => resumeRepository.findById(id))
      );

      const validResumes = resumes.filter((r) => r !== null);

      if (validResumes.length === 0) {
        throw new AppError('No valid resumes found', 404);
      }

      const archive = archiver('zip', {
        zlib: { level: 9 },
      });

      const chunks: Buffer[] = [];
      archive.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
      });

      // Generate pre-signed URLs and download files
      for (const resume of validResumes) {
        if (!resume) continue;

        try {
          const url = await s3Service.getSignedUrl(resume.s3Key);
          const response = await fetch(url);
          const buffer = await response.arrayBuffer();

          archive.append(Buffer.from(buffer), {
            name: resume.originalName,
          });
        } catch (error) {
          logger.error(`Failed to add ${resume.originalName} to ZIP: ${error}`);
        }
      }

      await archive.finalize();

      return new Promise((resolve, reject) => {
        archive.on('end', () => {
          resolve(Buffer.concat(chunks));
        });
        archive.on('error', (err) => {
          reject(err);
        });
      });
    } catch (error) {
      logger.error(`Error creating ZIP export: ${error}`);
      throw new AppError('Failed to create ZIP export', 500);
    }
  }

  async exportToCSV(): Promise<string> {
    try {
      const allResumes = await resumeRepository.findAll({}, { page: 1, limit: 10000 });

      const headers = [
        'ID',
        'User ID',
        'File Name',
        'Original Name',
        'File Size (bytes)',
        'Upload Date',
        'Department',
        'Year of Passing',
        'Skills',
        'Download Count',
      ];

      const rows = allResumes.data.map((resume) => {
        const resumeId = this.toObjectIdString(resume._id);
        const userId = this.toObjectIdString(resume.userId);

        return [
          resumeId,
          userId,
        resume.fileName,
        resume.originalName,
        resume.fileSize.toString(),
        resume.uploadDate.toISOString(),
        resume.metadata.department || '',
        resume.metadata.yearOfPassing?.toString() || '',
        (resume.metadata.skills || []).join('; '),
        resume.downloadCount.toString(),
        ];
      });

      const csvContent = [
        headers.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
      ].join('\n');

      return csvContent;
    } catch (error) {
      logger.error(`Error creating CSV export: ${error}`);
      throw new AppError('Failed to create CSV export', 500);
    }
  }

  async exportToExcel(): Promise<Buffer> {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Resumes');

      const allResumes = await resumeRepository.findAll({}, { page: 1, limit: 10000 });

      // Add headers
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 30 },
        { header: 'User ID', key: 'userId', width: 30 },
        { header: 'File Name', key: 'fileName', width: 30 },
        { header: 'Original Name', key: 'originalName', width: 40 },
        { header: 'File Size (bytes)', key: 'fileSize', width: 15 },
        { header: 'Upload Date', key: 'uploadDate', width: 20 },
        { header: 'Department', key: 'department', width: 20 },
        { header: 'Year of Passing', key: 'yearOfPassing', width: 15 },
        { header: 'Skills', key: 'skills', width: 40 },
        { header: 'Download Count', key: 'downloadCount', width: 15 },
      ];

      // Add data
      allResumes.data.forEach((resume) => {
        worksheet.addRow({
          id: this.toObjectIdString(resume._id),
          userId: this.toObjectIdString(resume.userId),
          fileName: resume.fileName,
          originalName: resume.originalName,
          fileSize: resume.fileSize,
          uploadDate: resume.uploadDate,
          department: resume.metadata.department || '',
          yearOfPassing: resume.metadata.yearOfPassing || '',
          skills: (resume.metadata.skills || []).join('; '),
          downloadCount: resume.downloadCount,
        });
      });

      // Style header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };

      const buffer = await workbook.xlsx.writeBuffer();
      return Buffer.from(buffer);
    } catch (error) {
      logger.error(`Error creating Excel export: ${error}`);
      throw new AppError('Failed to create Excel export', 500);
    }
  }
}

export const exportService = new ExportService();

