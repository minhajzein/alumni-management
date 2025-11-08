import { AppError } from './AppError';

/**
 * Validate PDF file by checking magic number (first bytes)
 * PDF files start with %PDF-
 */
export const validatePdfFile = (buffer: Buffer): boolean => {
  if (buffer.length < 4) {
    return false;
  }

  // Check PDF magic number
  const pdfSignature = buffer.toString('ascii', 0, 4);
  return pdfSignature === '%PDF';
};

/**
 * Validate image file by checking magic numbers
 */
export const validateImageFile = (buffer: Buffer): boolean => {
  if (buffer.length < 4) {
    return false;
  }

  // Check common image signatures
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }

  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return true;
  }

  return false;
};

/**
 * Validate file size
 */
export const validateFileSize = (size: number, maxSize: number): void => {
  if (size > maxSize) {
    throw new AppError(
      `File size exceeds maximum allowed size of ${maxSize / 1024 / 1024}MB`,
      400
    );
  }
};

