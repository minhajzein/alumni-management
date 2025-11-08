import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { userRepository } from '../repositories/UserRepository';
import { AppError } from '../utils/AppError';
import logger from '../utils/logger';

export class TwoFactorService {
  async generateSecret(userId: string): Promise<{ secret: string; qrCodeUrl: string }> {
    const secret = speakeasy.generateSecret({
      name: `Alumni Management (${userId})`,
      issuer: 'Alumni Management System',
    });

    // Store secret temporarily (user needs to verify before enabling)
    await userRepository.update(userId, {
      twoFactorSecret: secret.base32,
    });

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url || '');

    return {
      secret: secret.base32,
      qrCodeUrl,
    };
  }

  async verifyToken(userId: string, token: string): Promise<boolean> {
    const user = await userRepository.findById(userId, true);
    if (!user || !user.twoFactorSecret) {
      throw new AppError('2FA not set up for this user', 400);
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time steps before/after
    });

    return verified;
  }

  async enable2FA(userId: string, token: string): Promise<void> {
    const verified = await this.verifyToken(userId, token);
    if (!verified) {
      throw new AppError('Invalid 2FA token', 400);
    }

    await userRepository.update(userId, {
      twoFactorEnabled: true,
    });

    logger.info(`2FA enabled for user ${userId}`);
  }

  async disable2FA(userId: string): Promise<void> {
    await userRepository.update(userId, {
      twoFactorEnabled: false,
      twoFactorSecret: undefined,
    });

    logger.info(`2FA disabled for user ${userId}`);
  }

  async generateBackupCodes(userId: string): Promise<string[]> {
    // Generate 10 backup codes
    const backupCodes = Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );

    // Store hashed backup codes (in production, hash them)
    // For now, we'll return them directly
    // In production, store hashed versions in database

    return backupCodes;
  }
}

export const twoFactorService = new TwoFactorService();

