import { Controller, Post, Body, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { OtpService } from '../common/services/otp.service';
import { MailerService } from '../common/services/mailer.service';
import { UsersService } from '../users/users.service';
import { createClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

@Controller('auth/forgot-password')
export class ForgotPasswordController {
    constructor(
        private authService: AuthService,
        private otpService: OtpService,
        private mailerService: MailerService,
        private usersService: UsersService,
        private config: ConfigService,
    ) { }

    @Post('send-otp')
    async sendOTP(@Body() body: { email: string }) {
        try {
            const { email } = body;

            if (!email) {
                throw new BadRequestException('Email is required');
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new BadRequestException('Invalid email format');
            }

            // Check if user exists (try both Supabase auth and local users table)
            const supabaseUrl = this.config.get<string>('SUPABASE_URL');
            const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

            if (!supabaseUrl || !supabaseServiceKey) {
                throw new InternalServerErrorException('Missing Supabase configuration');
            }

            const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

            // Check if user exists in Supabase
            const { data: users, error } = await supabaseAdmin.auth.admin.listUsers();

            if (error) {
                console.error('Error listing users:', error);
                throw new InternalServerErrorException('Failed to verify user');
            }

            const userExists = users.users.some((u) => u.email === email);

            if (!userExists) {
                // For security, we don't reveal if the email exists or not
                // But we still return success message
                return {
                    success: true,
                    message: 'If an account with this email exists, an OTP has been sent to it.',
                };
            }

            // Generate OTP
            const otp = this.otpService.generateOTP();

            // Store OTP
            this.otpService.storeOTP(email, otp);

            // Send OTP via email
            try {
                await this.mailerService.sendOtpEmail(email, otp);
            } catch (mailError) {
                console.error('Failed to send OTP email:', mailError);
                this.otpService.deleteOTP(email);
                throw new InternalServerErrorException('Failed to send OTP. Please try again.');
            }

            return {
                success: true,
                message: 'OTP sent successfully. Please check your email.',
            };
        } catch (error) {
            if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
                throw error;
            }
            console.error('Send OTP error:', error);
            throw new InternalServerErrorException('An error occurred while sending OTP');
        }
    }

    @Post('reset')
    async resetPassword(
        @Body() body: { email: string; otp: string; newPassword: string },
    ) {
        try {
            const { email, otp, newPassword } = body;

            if (!email || !otp || !newPassword) {
                throw new BadRequestException('Email, OTP, and new password are required');
            }

            if (otp.length !== 6) {
                throw new BadRequestException('Invalid OTP format');
            }

            if (newPassword.length < 6) {
                throw new BadRequestException('Password must be at least 6 characters long');
            }

            // Verify OTP
            const isOtpValid = this.otpService.verifyOTP(email, otp);

            if (!isOtpValid) {
                throw new BadRequestException('Invalid or expired OTP');
            }

            // Get Supabase admin client
            const supabaseUrl = this.config.get<string>('SUPABASE_URL');
            const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

            if (!supabaseUrl || !supabaseServiceKey) {
                throw new InternalServerErrorException('Missing Supabase configuration');
            }

            const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

            // Get user from Supabase by email
            const { data: users, error: userError } = await supabaseAdmin.auth.admin.listUsers();

            if (userError) {
                console.error('Error listing users:', userError);
                throw new InternalServerErrorException('Failed to find user');
            }

            const user = users.users.find((u) => u.email === email);

            if (!user) {
                throw new BadRequestException('User not found');
            }

            // Update password in Supabase
            const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
                password: newPassword,
            });

            if (updateError) {
                console.error('Error updating password:', updateError);
                throw new InternalServerErrorException('Failed to update password');
            }

            return {
                success: true,
                message: 'Password reset successfully',
            };
        } catch (error) {
            if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
                throw error;
            }
            console.error('Reset password error:', error);
            throw new InternalServerErrorException('An error occurred while resetting password');
        }
    }
}
