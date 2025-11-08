import { TextractClient, DetectDocumentTextCommand } from '@aws-sdk/client-textract';
import { env } from '../config/env';
import { s3Service } from './S3Service';
import logger from '../utils/logger';

export class TextractService {
  private textractClient: TextractClient;

  constructor() {
    this.textractClient = new TextractClient({
      region: env.aws.region,
      credentials: {
        accessKeyId: env.aws.accessKeyId,
        secretAccessKey: env.aws.secretAccessKey,
      },
    });
  }

  async extractTextFromS3(s3Bucket: string, s3Key: string): Promise<string> {
    try {
      const command = new DetectDocumentTextCommand({
        Document: {
          S3Object: {
            Bucket: s3Bucket,
            Name: s3Key,
          },
        },
      });

      const response = await this.textractClient.send(command);

      // Extract text from blocks
      const textBlocks = response.Blocks?.filter((block) => block.BlockType === 'LINE') || [];
      const extractedText = textBlocks
        .map((block) => block.Text || '')
        .join(' ')
        .trim();

      return extractedText;
    } catch (error) {
      const errorName = (error as { name?: string }).name;

      if (errorName === 'UnsupportedDocumentException') {
        logger.warn('Textract unsupported document format. Skipping text extraction.', {
          s3Bucket,
          s3Key,
        });
        return '';
      }

      logger.error(`Error extracting text from PDF: ${error}`);
      throw error;
    }
  }
}

export const textractService = new TextractService();

