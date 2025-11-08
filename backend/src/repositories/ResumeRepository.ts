import Resume, { IResume } from '../models/Resume';
import { PaginationParams, PaginatedResponse } from '../types';

export class ResumeRepository {
  async create(resumeData: Partial<IResume>): Promise<IResume> {
    const resume = new Resume(resumeData);
    return resume.save();
  }

  async findById(id: string): Promise<IResume | null> {
    return Resume.findById(id).populate('userId', 'fullName email department').exec();
  }

  async findByUserId(
    userId: string,
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<IResume>> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    const skip = (page - 1) * limit;

    const sortBy = pagination?.sortBy || 'uploadDate';
    const sortOrder = pagination?.sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder };

    const [data, total] = await Promise.all([
      Resume.find({ userId })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select('-extractedText')
        .exec(),
      Resume.countDocuments({ userId }),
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

  async findAll(
    filters: {
      department?: string;
      yearOfPassing?: number;
      search?: string;
    },
    pagination?: PaginationParams
  ): Promise<PaginatedResponse<IResume>> {
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 10;
    const skip = (page - 1) * limit;

    const sortBy = pagination?.sortBy || 'uploadDate';
    const sortOrder = pagination?.sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder };

    const query: any = {};

    if (filters.department) {
      query['metadata.department'] = filters.department;
    }

    if (filters.yearOfPassing) {
      query['metadata.yearOfPassing'] = filters.yearOfPassing;
    }

    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const [data, total] = await Promise.all([
      Resume.find(query)
        .populate('userId', 'fullName email department yearOfPassing')
        .sort(filters.search ? { score: { $meta: 'textScore' } } : sort)
        .skip(skip)
        .limit(limit)
        .select('-extractedText')
        .exec(),
      Resume.countDocuments(query),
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

  async update(id: string, updateData: Partial<IResume>): Promise<IResume | null> {
    return Resume.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .select('-extractedText')
      .exec();
  }

  async delete(id: string): Promise<IResume | null> {
    return Resume.findByIdAndDelete(id).exec();
  }

  async incrementDownloadCount(id: string): Promise<void> {
    await Resume.findByIdAndUpdate(id, {
      $inc: { downloadCount: 1 },
      $set: { lastDownloadedAt: new Date() },
    }).exec();
  }

  async updateExtractedText(id: string, text: string): Promise<void> {
    await Resume.findByIdAndUpdate(id, { extractedText: text }).exec();
  }

  async getStatistics(): Promise<{
    totalResumes: number;
    totalDownloads: number;
    byDepartment: Array<{ department: string; count: number }>;
    byYear: Array<{ year: number; count: number }>;
    totalStorage: number;
  }> {
    const [totalResumes, downloadStats, departmentStats, yearStats] = await Promise.all([
      Resume.countDocuments(),
      Resume.aggregate([
        {
          $group: {
            _id: null,
            totalDownloads: { $sum: '$downloadCount' },
            totalStorage: { $sum: '$fileSize' },
          },
        },
      ]),
      Resume.aggregate([
        { $match: { 'metadata.department': { $exists: true, $ne: null } } },
        {
          $group: {
            _id: '$metadata.department',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Resume.aggregate([
        { $match: { 'metadata.yearOfPassing': { $exists: true, $ne: null } } },
        {
          $group: {
            _id: '$metadata.yearOfPassing',
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
      ]),
    ]);

    const stats = downloadStats[0] || { totalDownloads: 0, totalStorage: 0 };

    return {
      totalResumes,
      totalDownloads: stats.totalDownloads,
      byDepartment: departmentStats.map((d) => ({ department: d._id, count: d.count })),
      byYear: yearStats.map((y) => ({ year: y._id, count: y.count })),
      totalStorage: stats.totalStorage,
    };
  }
}

export const resumeRepository = new ResumeRepository();

