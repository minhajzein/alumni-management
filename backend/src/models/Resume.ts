import mongoose, { Schema, Document } from 'mongoose';

export interface IResume extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  fileName: string;
  originalName: string;
  s3Key: string;
  s3Bucket: string;
  s3Region: string;
  fileSize: number;
  mimeType: string;
  uploadDate: Date;
  metadata: {
    department?: string;
    yearOfPassing?: number;
    skills?: string[];
  };
  downloadCount: number;
  lastDownloadedAt?: Date;
  extractedText?: string; // For search functionality from AWS Textract
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    s3Key: {
      type: String,
      required: true,
      unique: true,
    },
    s3Bucket: {
      type: String,
      required: true,
    },
    s3Region: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    metadata: {
      department: String,
      yearOfPassing: Number,
      skills: [String],
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    lastDownloadedAt: Date,
    extractedText: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for search and filtering
ResumeSchema.index({ userId: 1, uploadDate: -1 });
ResumeSchema.index({ 'metadata.department': 1 });
ResumeSchema.index({ 'metadata.yearOfPassing': 1 });
ResumeSchema.index({ extractedText: 'text' });

export default mongoose.model<IResume>('Resume', ResumeSchema);
