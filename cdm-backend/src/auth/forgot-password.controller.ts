import {
    BadRequestException,
    Body,
    Controller,
    InternalServerErrorException,
    Post,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { MailerService } from '../common/services/mailer.service';
import { OtpService } from '../common/services/otp.service';
import { UsersService } from '../users/users.service';

@Controller('auth/forgot-password')
export class ForgotPasswordController {
    constructor(
        private readonly otpService: OtpService,
        private readonly mailerService: MailerService,
        private readonly usersService: UsersService,
        private readonly config: ConfigService,
    ) { }

    @Post('send-otp')
    async sendOTP(@Body() body: { email: string }) {
        try {
            const { email } = body;

            if (!email) {
                throw new BadRequestException('Email is required');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new BadRequestException('Invalid email format');
            }

            const supabaseUrl = this.config.get<string>('SUPABASE_URL');
            const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

            if (!supabaseUrl || !supabaseServiceKey) {
                throw new InternalServerErrorException('Missing Supabase configuration');
            }

            const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
            const { data: authUsers, error } = await supabaseAdmin.auth.admin.listUsers();

            if (error) {
                console.error('Error listing auth users:', error);
                throw new InternalServerErrorException('Failed to verify user');
            }

            const authUserExists = authUsers.users.some((user) => user.email === email);
            const localUser = await this.usersService.findByEmail(email);
            const userExists = authUserExists || !!localUser;

            if (!userExists) {
                throw new BadRequestException('This email is not registered');
            }

            const otp = this.otpService.generateOTP();
            this.otpService.storeOTP(email, otp);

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
    async resetPassword(@Body() body: { email: string; otp: string; newPassword: string }) {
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

            const isOtpValid = this.otpService.verifyOTP(email, otp);
            if (!isOtpValid) {
                throw new BadRequestException('Invalid or expired OTP');
            }

            const supabaseUrl = this.config.get<string>('SUPABASE_URL');
            const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

            if (!supabaseUrl || !supabaseServiceKey) {
                throw new InternalServerErrorException('Missing Supabase configuration');
            }

            const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
            const { data: authUsers, error } = await supabaseAdmin.auth.admin.listUsers();

            if (error) {
                console.error('Error listing auth users:', error);
                throw new InternalServerErrorException('Failed to find user');
            }

            const user = authUsers.users.find((item) => item.email === email);
            if (!user) {
                throw new BadRequestException('This email is not registered');
            }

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
