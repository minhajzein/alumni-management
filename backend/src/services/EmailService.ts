import nodemailer from 'nodemailer';
import { env } from '../config/env';
import logger from '../utils/logger';

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isConfigured: boolean = false;

  constructor() {
    try {
      if (env.email.user && env.email.pass) {
        this.transporter = nodemailer.createTransport({
          host: env.email.host || 'smtp.gmail.com',
          port: env.email.port || 587,
          secure: env.email.port === 465,
          auth: {
            user: env.email.user,
            pass: env.email.pass,
          },
        });
        this.isConfigured = true;
        logger.info('📧 Email service configured successfully');
      } else {
        logger.warn('⚠️ Email credentials missing. Email notifications disabled.');
      }
    } catch (error) {
      logger.error('⚠️ Email service initialization failed:', error);
      this.isConfigured = false;
    }
  }

  private async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (!this.isConfigured || !this.transporter) {
      logger.warn(`ℹ️ Would send email to ${to} (email disabled)`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: env.email.from || env.email.user,
        to,
        subject,
        html,
      });
      logger.info(`✅ Email sent successfully to ${to} - ${subject}`);
    } catch (error: any) {
      logger.error(`⚠️ Failed to send email to ${to}: ${error.message}`);
    }
  }

  async sendWelcomeEmail(email: string, fullName: string): Promise<void> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Welcome, ${fullName}!</h1>
        <p>Thank you for registering with the Alumni Management System.</p>
        <p>You can now upload your resume and connect with other alumni.</p>
        <p>Best regards,<br/>Alumni Management Team</p>
      </div>
    `;
    await this.sendEmail(email, 'Welcome to Alumni Management System', html);
  }

  async sendResumeUploadConfirmation(
    email: string,
    fullName: string,
    fileName: string
  ): Promise<void> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Resume Uploaded Successfully</h1>
        <p>Dear ${fullName},</p>
        <p>Your resume "${fileName}" has been uploaded successfully.</p>
        <p>You can download or manage it from your dashboard.</p>
        <p>Best regards,<br/>Alumni Management Team</p>
      </div>
    `;
    await this.sendEmail(email, 'Resume Upload Confirmation', html);
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetUrl = `${
      process.env.FRONTEND_URL || 'http://localhost:5173'
    }/reset-password?token=${resetToken}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Password Reset Request</h1>
        <p>You requested to reset your password.</p>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `;
    await this.sendEmail(email, 'Password Reset Request', html);
  }
}

export const emailService = new EmailService();
