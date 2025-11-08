import mongoose from 'mongoose';
import { activityLogRepository } from '../repositories/ActivityLogRepository';
import { AuthenticatedRequest } from '../types';

export class ActivityLogService {
  async logActivity(
    userId: mongoose.Types.ObjectId | string,
    action: string,
    resourceType: 'resume' | 'user' | 'admin',
    resourceId?: string,
    details?: Record<string, unknown>,
    req?: AuthenticatedRequest
  ): Promise<void> {
    let normalizedUserId: mongoose.Types.ObjectId;

    if (typeof userId === 'string') {
      try {
        normalizedUserId = new mongoose.Types.ObjectId(userId);
      } catch (error) {
        // If the user id cannot be converted, skip logging to prevent runtime errors
        return;
      }
    } else {
      normalizedUserId = userId;
    }

    await activityLogRepository.create({
      userId: normalizedUserId,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress: req?.ip || req?.socket.remoteAddress,
      userAgent: req?.headers['user-agent'],
    });
  }

  async getActivityLogs(
    filters: {
      userId?: mongoose.Types.ObjectId;
      action?: string;
      resourceType?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination?: { page: number; limit: number }
  ) {
    return activityLogRepository.findAll(filters, pagination);
  }
}

export const activityLogService = new ActivityLogService();
