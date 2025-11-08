import mongoose from 'mongoose';
import { resumeRepository } from '../repositories/ResumeRepository';
import { s3Service } from './S3Service';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';
import { IResume } from '../models/Resume';
import { emailService } from './EmailService';
import { userRepository } from '../repositories/UserRepository';
import { activityLogService } from './ActivityLogService';
import { emitNotification } from '../config/socket';
import { textractService } from './TextractService';

export class ResumeService {
  private resolveDocumentId(id: unknown): string | undefined {
    if (typeof id === 'string') {
      return id;
    }

    if (id && typeof (id as { toString?: () => string }).toString === 'function') {
      try {
        return (id as { toString: () => string }).toString();
      } catch (error) {
        logger.warn('Failed to convert document id to string', { error });
      }
    }

    return undefined;
  }

  async createResume(
    userId: string,
    file: Express.Multer.File & { location?: string; key?: string },
    metadata: {
      department?: string;
      yearOfPassing?: number;
      skills?: string[];
    }
  ): Promise<IResume> {
    try {
      if (!file.location || !file.key) {
        throw new AppError('File upload failed', 500);
      }

      let userObjectId: mongoose.Types.ObjectId;
      try {
        userObjectId = new mongoose.Types.ObjectId(userId);
      } catch (error) {
        throw new AppError('Invalid user identifier provided', 400);
      }

      const resume = await resumeRepository.create({
        userId: userObjectId,
        fileName: file.key.split('/').pop() || file.originalname,
        originalName: file.originalname,
        s3Key: file.key,
        s3Bucket: process.env.S3_BUCKET_NAME || '',
        s3Region: process.env.AWS_REGION || 'us-east-1',
        fileSize: file.size,
        mimeType: file.mimetype,
        uploadDate: new Date(),
        metadata,
      });

      // Send upload confirmation email (non-blocking)
      const user = await userRepository.findById(userId);
      if (user) {
        emailService
          .sendResumeUploadConfirmation(user.email, user.fullName, file.originalname)
          .catch((err) => {
            logger.error(`Failed to send upload confirmation email: ${err}`);
          });
      }

      // Log activity
      const resumeId = this.resolveDocumentId(resume._id);

      activityLogService
        .logActivity(userId, 'resume_uploaded', 'resume', resumeId, {
          fileName: file.originalname,
          fileSize: file.size,
        })
        .catch((err) => {
          logger.error(`Failed to log activity: ${err}`);
        });

      // Send real-time notification
      if ((global as any).io) {
        emitNotification((global as any).io, userId, {
          type: 'success',
          message: 'Resume uploaded successfully',
          data: { resumeId },
        });
      }

      // Extract text from PDF using AWS Textract (async, non-blocking)
      textractService
        .extractTextFromS3(resume.s3Bucket, resume.s3Key)
        .then((extractedText) => {
          if (!resumeId) {
            return;
          }

          return resumeRepository.updateExtractedText(resumeId, extractedText);
        })
        .catch((err) => {
          logger.error(`Failed to extract text from resume: ${err}`);
        });

      return resume;
    } catch (error) {
      logger.error(`Error creating resume: ${error}`);
      // If database save fails, delete from S3
      if (file.key) {
        await s3Service.deleteFile(file.key).catch((err) => {
          logger.error(`Failed to delete file from S3 after DB error: ${err}`);
        });
      }
      throw error;
    }
  }

  async getResumeById(resumeId: string, userId: string, isAdmin = false): Promise<IResume> {
    const resume = await resumeRepository.findById(resumeId);
    if (!resume) {
      throw new AppError('Resume not found', 404);
    }

    if (!isAdmin) {
      const owner = resume.userId as unknown;
      let ownerId: string | undefined;

      if (typeof owner === 'string') {
        ownerId = owner;
      } else if (owner && typeof (owner as { _id?: unknown })._id === 'object') {
        ownerId = (owner as { _id?: { toString?: () => string } })._id?.toString?.();
      } else if (owner && typeof (owner as { toString?: () => string }).toString === 'function') {
        ownerId = (owner as { toString?: () => string }).toString?.();
      }

      if (!ownerId || ownerId !== userId) {
        throw new AppError('Unauthorized to access this resume', 403);
      }
    }

    return resume;
  }

  async getUserResumes(
    userId: string,
    pagination?: { page: number; limit: number; sortBy?: string; sortOrder?: 'asc' | 'desc' }
  ) {
    return resumeRepository.findByUserId(userId, pagination);
  }

  async getAllResumes(
    filters: {
      department?: string;
      yearOfPassing?: number;
      search?: string;
    },
    pagination?: { page: number; limit: number; sortBy?: string; sortOrder?: 'asc' | 'desc' }
  ) {
    return resumeRepository.findAll(filters, pagination);
  }

  async getDownloadUrl(resumeId: string, userId: string, isAdmin = false): Promise<string> {
    if (!resumeId || !mongoose.Types.ObjectId.isValid(resumeId)) {
      throw new AppError('Invalid or missing resume ID', 400);
    }

    const resume = await this.getResumeById(resumeId, userId, isAdmin);

    // Generate pre-signed URL
    const url = await s3Service.getSignedUrl(resume.s3Key);

    // Increment download count
    await resumeRepository.incrementDownloadCount(resumeId);

    // Log activity
    activityLogService.logActivity(userId, 'resume_downloaded', 'resume', resumeId).catch((err) => {
      logger.error(`Failed to log activity: ${err}`);
    });

    return url;
  }

  async deleteResume(resumeId: string, userId: string, isAdmin = false): Promise<void> {
    const resume = await this.getResumeById(resumeId, userId, isAdmin);

    // Delete from S3
    await s3Service.deleteFile(resume.s3Key);

    // Delete from database
    await resumeRepository.delete(resumeId);

    // Log activity
    activityLogService.logActivity(userId, 'resume_deleted', 'resume', resumeId).catch((err) => {
      logger.error(`Failed to log activity: ${err}`);
    });
  }

  async deleteMultipleResumes(resumeIds: string[], userId: string, isAdmin = false): Promise<void> {
    const resumes = await Promise.all(
      resumeIds.map((id) => this.getResumeById(id, userId, isAdmin).catch(() => null))
    );

    const validResumes = resumes.filter((r): r is IResume => r !== null);
    const s3Keys = validResumes.map((r) => r.s3Key);

    // Delete from S3
    if (s3Keys.length > 0) {
      await s3Service.deleteFiles(s3Keys);
    }

    // Delete from database
    await Promise.all(resumeIds.map((id) => resumeRepository.delete(id)));
  }

  async updateResume(
    resumeId: string,
    userId: string,
    updateData: {
      department?: string;
      yearOfPassing?: number;
      skills?: string[];
    },
    isAdmin = false
  ): Promise<IResume> {
    await this.getResumeById(resumeId, userId, isAdmin);
    return resumeRepository.update(resumeId, { metadata: updateData }) as Promise<IResume>;
  }

  async getStatistics() {
    return resumeRepository.getStatistics();
  }
}

export const resumeService = new ResumeService();
