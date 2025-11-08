import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Upload } from '@aws-sdk/lib-storage';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';
import logger from '../utils/logger';
import { cacheService } from '../config/redis';

export class S3Service {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: env.aws.region,
      credentials: {
        accessKeyId: env.aws.accessKeyId,
        secretAccessKey: env.aws.secretAccessKey,
      },
    });
    this.bucketName = env.aws.bucketName;
  }

  /**
   * Generate pre-signed URL for downloading a file (with Redis caching)
   */
  async getSignedUrl(s3Key: string, expiresIn: number = 3600): Promise<string> {
    try {
      // Check cache first
      const cacheKey = `s3-url:${s3Key}`;
      const cachedUrl = await cacheService.get(cacheKey);
      if (cachedUrl) {
        return cachedUrl;
      }

      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });

      // Cache the URL for 5 minutes (less than expiry to ensure it's valid)
      const cacheExpiry = Math.min(300, expiresIn - 60); // 5 minutes or expiry - 1 minute
      if (cacheExpiry > 0) {
        await cacheService.set(cacheKey, url, cacheExpiry);
      }

      return url;
    } catch (error) {
      logger.error(`Error generating pre-signed URL for ${s3Key}:`, error);
      throw new AppError('Failed to generate download URL', 500);
    }
  }

  /**
   * Delete a file from S3
   */
  async deleteFile(s3Key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
      });

      await this.s3Client.send(command);
      logger.info(`Successfully deleted file from S3: ${s3Key}`);
    } catch (error) {
      logger.error(`Error deleting file ${s3Key} from S3:`, error);
      throw new AppError('Failed to delete file from storage', 500);
    }
  }

  /**
   * Delete multiple files from S3
   */
  async deleteFiles(s3Keys: string[]): Promise<void> {
    try {
      const deletePromises = s3Keys.map((key) =>
        this.s3Client.send(
          new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
          })
        )
      );

      await Promise.all(deletePromises);
      logger.info(`Successfully deleted ${s3Keys.length} files from S3`);
    } catch (error) {
      logger.error(`Error deleting files from S3:`, error);
      throw new AppError('Failed to delete files from storage', 500);
    }
  }

  /**
   * Check if a file exists in S3
   */
  async fileExists(s3Key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get file metadata from S3
   */
  async getFileMetadata(s3Key: string): Promise<{
    contentLength?: number;
    contentType?: string;
    lastModified?: Date;
  }> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
      });

      const response = await this.s3Client.send(command);
      return {
        contentLength: response.ContentLength,
        contentType: response.ContentType,
        lastModified: response.LastModified,
      };
    } catch (error) {
      logger.error(`Error getting file metadata for ${s3Key}:`, error);
      throw new AppError('Failed to get file metadata', 500);
    }
  }

  /**
   * List files for a user
   */
  async listUserFiles(userId: string, prefix: string = ''): Promise<string[]> {
    try {
      const fullPrefix = prefix || `resumes/${userId}/`;
      const command = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: fullPrefix,
      });

      const response = await this.s3Client.send(command);
      return (response.Contents || []).map((obj) => obj.Key || '').filter(Boolean);
    } catch (error) {
      logger.error(`Error listing files for user ${userId}:`, error);
      throw new AppError('Failed to list files', 500);
    }
  }

  /**
   * Calculate storage size for a user
   */
  async calculateUserStorage(userId: string): Promise<number> {
    try {
      const files = await this.listUserFiles(userId);
      let totalSize = 0;

      for (const key of files) {
        const metadata = await this.getFileMetadata(key);
        totalSize += metadata.contentLength || 0;
      }

      return totalSize;
    } catch (error) {
      logger.error(`Error calculating storage for user ${userId}:`, error);
      return 0;
    }
  }
}

export const s3Service = new S3Service();

