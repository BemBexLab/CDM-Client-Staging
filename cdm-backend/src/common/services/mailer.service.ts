import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailerService {
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const smtpHost = this.config.get<string>('SMTP_HOST');
    const smtpPortStr = this.config.get<string>('SMTP_PORT');
    const smtpSecureStr = this.config.get<string>('SMTP_SECURE');
    const smtpUser = this.config.get<string>('SMTP_USER');
    const smtpPass = this.config.get<string>('SMTP_PASS');

    // Convert port to number
    const smtpPort = smtpPortStr ? parseInt(smtpPortStr, 10) : 587;

    // Convert secure to boolean
    const smtpSecure =
      smtpSecureStr === 'true' ||
      smtpSecureStr === '1' ||
      smtpPort === 465;

    if (!smtpHost || !smtpUser || !smtpPass) {
      console.warn('SMTP configuration incomplete. Some email features may not work.');
    }

    this.transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  async sendOtpEmail(
    toEmail: string,
    otp: string,
    senderName: string = 'Car Deal Marketplace',
  ): Promise<void> {
    const fromEmail = this.config.get<string>('SMTP_USER');

    const mailOptions = {
      from: `"${senderName}" <${fromEmail}>`,
      to: toEmail,
      subject: 'Your Password Reset OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #7800B0; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Car Deal Marketplace</h1>
          </div>
          <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #333; margin-top: 0;">Password Reset Request</h2>
            <p style="color: #666; font-size: 16px; line-height: 1.5;">
              You requested a password reset. Use the OTP below to reset your password:
            </p>
            <div style="background-color: #7800B0; color: white; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #ddd;">Your OTP Code</p>
              <p style="margin: 10px 0; font-size: 36px; font-weight: bold; letter-spacing: 5px; font-family: 'Courier New', monospace;">
                ${otp}
              </p>
            </div>
            <p style="color: #999; font-size: 13px;">
              This OTP is valid for 5 minutes. Do not share this code with anyone.
            </p>
            <p style="color: #999; font-size: 13px;">
              If you did not request a password reset, please ignore this email or contact support.
            </p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            <p style="color: #999; font-size: 12px; text-align: center;">
              &copy; 2026 Car Deal Marketplace. All rights reserved.
            </p>
          </div>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending OTP email:', error);
      throw error;
    }
  }

  async sendLeaseActivatedEmail(
    toEmail: string,
    listingTitle: string,
    listingId?: string,
    senderName: string = 'Car Deal Marketplace',
  ): Promise<void> {
    const fromEmail = this.config.get<string>('SMTP_USER');
    const viewLink = listingId ? `https://cardealmarketplace.com/lease-listing/${listingId}` : '#';

    const mailOptions = {
      from: `"${senderName}" <${fromEmail}>`,
      to: toEmail,
      subject: `Your lease listing is active: ${listingTitle}`,
      html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background-color: #7800B0; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
              <h1 style="color: white; margin: 0;">Car Deal Marketplace</h1>
            </div>
            <div style="background-color: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px;">
              <h2 style="color: #333; margin-top: 0;">Listing Activated</h2>
              <p style="color: #666; font-size: 16px; line-height: 1.5;">Good news — your lease listing <strong>${listingTitle}</strong> is now active on Car Deal Marketplace.</p>
              

              <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
              <p style="color: #999; font-size: 12px; text-align: center;">&copy; 2026 Car Deal Marketplace. All rights reserved.</p>
            </div>
          </div>
        `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error sending lease activated email:', error);
      throw error;
    }
  }
}
