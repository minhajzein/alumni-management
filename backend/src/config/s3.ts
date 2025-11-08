import multer from 'multer';
import multerS3 from 'multer-s3';
import { S3Client } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { env } from './env';
import { AppError } from '../utils/AppError';

// Initialize S3 client
const s3Client = new S3Client({
  region: env.aws.region,
  credentials: {
    accessKeyId: env.aws.accessKeyId,
    secretAccessKey: env.aws.secretAccessKey,
  },
});

// File filter for PDF validation
const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  // Check MIME type
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new AppError('Only PDF files are allowed', 400));
  }
};

// Multer-S3 configuration for resume uploads
export const resumeUpload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: env.aws.bucketName,
    acl: 'private', // Keep files private
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, {
        fieldName: file.fieldname,
        uploadedBy: (req as any).user?.id || 'unknown',
        uploadDate: new Date().toISOString(),
      });
    },
    key: (req, file, cb) => {
      const userId = (req as any).user?.id;
      if (!userId) {
        cb(new AppError('User authentication required', 401));
        return;
      }

      const uniqueId = uuidv4();
      const ext = path.extname(file.originalname);
      const key = `resumes/${userId}/${uniqueId}${ext}`;
      cb(null, key);
    },
  }),
  fileFilter,
  limits: {
    fileSize: env.fileUpload.maxFileSize,
  },
});

// Multer-S3 configuration for profile picture uploads
export const profilePictureUpload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: env.aws.bucketName,
    acl: 'private',
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: (req, file, cb) => {
      cb(null, {
        fieldName: file.fieldname,
        uploadedBy: (req as any).user?.id || 'unknown',
        uploadDate: new Date().toISOString(),
      });
    },
    key: (req, file, cb) => {
      const userId = (req as any).user?.id;
      if (!userId) {
        cb(new AppError('User authentication required', 401));
        return;
      }

      const uniqueId = uuidv4();
      const ext = path.extname(file.originalname);
      const key = `profile-pictures/${userId}/${uniqueId}${ext}`;
      cb(null, key);
    },
  }),
  fileFilter: (req, file, cb) => {
    // Allow image types
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new AppError('Only image files are allowed', 400));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB for profile pictures
  },
});

