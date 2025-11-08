import mongoose from 'mongoose';
import ActivityLog, { IActivityLog } from '../models/ActivityLog';
import { PaginationParams, PaginatedResponse } from '../types';

export class ActivityLogRepository {
  async create(logData: Partial<IActivityLog>): Promise<IActivityLog> {
    const log = new ActivityLog(logData);
    return log.save();
  }

  async findAll(
    filters: {
      userId?: mongoose.Types.ObjectId;
      action?: string;
      resourceType?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<IActivityLog>> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 50;
    const skip = (page - 1) * limit;

    const query: any = {};

    if (filters.userId) {
      query.userId = filters.userId;
    }

    if (filters.action) {
      query.action = filters.action;
    }

    if (filters.resourceType) {
      query.resourceType = filters.resourceType;
    }

    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.createdAt.$lte = filters.endDate;
      }
    }

    const [data, total] = await Promise.all([
      ActivityLog.find(query)
        .populate('userId', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      ActivityLog.countDocuments(query),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export const activityLogRepository = new ActivityLogRepository();
