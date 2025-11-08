import { Response, NextFunction } from 'express';
import { profilePictureUpload } from '../config/s3';
import { s3Service } from '../services/S3Service';
import { userRepository } from '../repositories/UserRepository';
import { AuthenticatedRequest } from '../types';
import logger from '../utils/logger';

export class ProfileController {
  async uploadProfilePicture(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    const upload = profilePictureUpload.single('profilePicture');

    upload(req, res, async (err) => {
      if (err) {
        return next(err);
      }

      try {
        const userId = req.user?.id;
        if (!userId) {
          return next(new Error('User not authenticated'));
        }

        const file = req.file as Express.Multer.File & { location?: string; key?: string };
        if (!file) {
          return next(new Error('No file uploaded'));
        }

        // Get existing profile picture
        const user = await userRepository.findById(userId);
        if (user?.profilePicture?.s3Key) {
          // Delete old profile picture
          await s3Service.deleteFile(user.profilePicture.s3Key).catch((err) => {
            logger.error(`Failed to delete old profile picture: ${err}`);
          });
        }

        // Update user with new profile picture
        await userRepository.update(userId, {
          profilePicture: {
            s3Key: file.key || '',
            s3Bucket: process.env.S3_BUCKET_NAME || '',
            s3Region: process.env.AWS_REGION || 'us-east-1',
          },
        });

        // Generate pre-signed URL for the new profile picture
        const profilePictureUrl = await s3Service.getSignedUrl(file.key || '', 3600 * 24); // 24 hours

        res.json({
          success: true,
          data: {
            profilePictureUrl,
          },
        });
      } catch (error) {
        next(error);
      }
    });
  }

  async getProfilePicture(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // If userId param exists, use it; otherwise use current authenticated user
      const userId = (req.params as any).userId || req.user?.id;
      if (!userId) {
        return next(new Error('User ID required'));
      }

      const user = await userRepository.findById(userId);
      if (!user || !user.profilePicture?.s3Key) {
        return res.json({
          success: true,
          data: { profilePictureUrl: null },
        });
      }

      const profilePictureUrl = await s3Service.getSignedUrl(user.profilePicture.s3Key, 3600 * 24);

      res.json({
        success: true,
        data: {
          profilePictureUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();

