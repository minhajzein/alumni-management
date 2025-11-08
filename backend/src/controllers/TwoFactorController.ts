import { Response, NextFunction } from 'express';
import { twoFactorService } from '../services/TwoFactorService';
import { AuthenticatedRequest } from '../types';

export class TwoFactorController {
  async generateSecret(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User not authenticated'));
      }

      const result = await twoFactorService.generateSecret(userId);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async enable(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { token } = req.body;

      if (!userId || !token) {
        return next(new Error('User ID and token required'));
      }

      await twoFactorService.enable2FA(userId, token);

      res.json({
        success: true,
        message: '2FA enabled successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async disable(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User not authenticated'));
      }

      await twoFactorService.disable2FA(userId);

      res.json({
        success: true,
        message: '2FA disabled successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async generateBackupCodes(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return next(new Error('User not authenticated'));
      }

      const backupCodes = await twoFactorService.generateBackupCodes(userId);

      res.json({
        success: true,
        data: { backupCodes },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const twoFactorController = new TwoFactorController();

