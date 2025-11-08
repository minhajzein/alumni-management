import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  role: 'user' | 'admin';
  fullName: string;
  department?: string;
  yearOfPassing?: number;
  careerInterests?: string[];
  contactNumber?: string;
  isVerified: boolean;
  refreshTokens: string[];
  profilePicture?: {
    s3Key: string;
    s3Bucket: string;
    s3Region: string;
  };
  twoFactorSecret?: string;
  twoFactorEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    yearOfPassing: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear() + 10,
    },
    careerInterests: {
      type: [String],
      default: [],
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    refreshTokens: {
      type: [String],
      default: [],
      select: false,
    },
    profilePicture: {
      s3Key: String,
      s3Bucket: String,
      s3Region: String,
    },
    twoFactorSecret: {
      type: String,
      select: false,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IUser>('User', UserSchema);
