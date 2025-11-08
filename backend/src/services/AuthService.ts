import bcrypt from 'bcrypt';
import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';
import { userRepository } from '../repositories/UserRepository';
import { AppError } from '../utils/AppError';
import { env } from '../config/env';
import { UserPayload } from '../types';
import logger from '../utils/logger';
import { emailService } from './EmailService';
import { IUser } from '../models/User';

export class AuthService {
  private readonly SALT_ROUNDS = 12;

  async register(userData: {
    email: string;
    password: string;
    fullName: string;
    department?: string;
    yearOfPassing?: number;
    careerInterests?: string[];
    contactNumber?: string;
  }): Promise<{ user: any; accessToken: string; refreshToken: string }> {
    // Check if user already exists
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, this.SALT_ROUNDS);

    // Create user
    const user: IUser = await userRepository.create({
      ...userData,
      password: hashedPassword,
      role: 'user',
      isVerified: false,
    });

    // Generate tokens
    const { accessToken, refreshToken } = this.generateTokens({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Save refresh token
    await userRepository.addRefreshToken(user._id.toString(), refreshToken);

    // Remove sensitive data
    const userResponse = user.toObject();
    delete (userResponse as any).password;
    delete (userResponse as any).refreshTokens;

    // Send welcome email (non-blocking)
    emailService.sendWelcomeEmail(user.email, user.fullName).catch((err) => {
      logger.error(`Failed to send welcome email: ${err}`);
    });

    return {
      user: userResponse,
      accessToken,
      refreshToken,
    };
  }

  async login(
    email: string,
    password: string,
    rememberMe = false
  ): Promise<{
    user: any;
    accessToken: string;
    refreshToken: string;
  }> {
    // Find user with password
    const user = await userRepository.findByEmail(email, true);

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // Generate tokens
    const { accessToken, refreshToken } = this.generateTokens({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Save refresh token
    await userRepository.addRefreshToken(user._id.toString(), refreshToken);

    // Remove sensitive data
    const userResponse = user.toObject();
    delete (userResponse as any).password;
    delete (userResponse as any).refreshTokens;

    // Send welcome email (non-blocking)
    emailService.sendWelcomeEmail(user.email, user.fullName).catch((err) => {
      logger.error(`Failed to send welcome email: ${err}`);
    });

    return {
      user: userResponse,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, env.jwt.refreshSecret) as UserPayload;

      // Find user
      const user = await userRepository.findById(decoded.id, true);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Check if refresh token is in user's refresh tokens
      if (!user?.refreshTokens?.includes(refreshToken)) {
        throw new AppError('Invalid refresh token', 401);
      }

      // Generate new tokens
      const tokens = this.generateTokens({
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      // Remove old refresh token and add new one (token rotation)
      await userRepository.removeRefreshToken(user._id.toString(), refreshToken);
      await userRepository.addRefreshToken(user._id.toString(), tokens.refreshToken);

      return tokens;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AppError('Invalid refresh token', 401);
      }
      throw error;
    }
  }

  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await userRepository.removeRefreshToken(userId, refreshToken);
    } else {
      await userRepository.removeAllRefreshTokens(userId);
    }
  }

  async logoutAllDevices(userId: string): Promise<void> {
    await userRepository.removeAllRefreshTokens(userId);
  }

  private generateTokens(payload: UserPayload): {
    accessToken: string;
    refreshToken: string;
  } {
    const accessSecret: Secret = env.jwt.accessSecret;

    const accessSignOptions: SignOptions = {
      expiresIn: env.jwt.accessExpiry as `${number}${'ms' | 's' | 'm' | 'h' | 'd' | 'w' | 'y'}`,
    };

    const accessToken = jwt.sign(payload, accessSecret, accessSignOptions);

    const refreshSecret: Secret = env.jwt.refreshSecret;

    const refreshSignOptions: SignOptions = {
      expiresIn: env.jwt.refreshExpiry as `${number}${'ms' | 's' | 'm' | 'h' | 'd' | 'w' | 'y'}`,
    };

    const refreshToken = jwt.sign(payload, refreshSecret, refreshSignOptions);

    return { accessToken, refreshToken };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await userRepository.findById(userId, true);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, this.SALT_ROUNDS);
    await userRepository.updatePassword(userId, hashedPassword);
  }
}

export const authService = new AuthService();
