import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

interface OTPRecord {
    otp: string;
    email: string;
    createdAt: number;
    expiresAt: number;
    attempts: number;
}

@Injectable()
export class OtpService {
    private otpStore: Map<string, OTPRecord> = new Map();
    private readonly OTP_EXPIRY_TIME = 5 * 60 * 1000; // 5 minutes
    private readonly MAX_ATTEMPTS = 3;

    generateOTP(): string {
        // Generate a 6-digit OTP
        return crypto.randomInt(0, 999999).toString().padStart(6, '0');
    }

    storeOTP(email: string, otp: string): void {
        const now = Date.now();
        const key = `otp_${email}`;

        this.otpStore.set(key, {
            otp,
            email,
            createdAt: now,
            expiresAt: now + this.OTP_EXPIRY_TIME,
            attempts: 0,
        });

        // Auto-cleanup expired OTPs
        this.cleanupExpiredOTPs();
    }

    verifyOTP(email: string, otp: string): boolean {
        const key = `otp_${email}`;
        const record = this.otpStore.get(key);

        if (!record) {
            return false;
        }

        const now = Date.now();

        // Check if OTP has expired
        if (now > record.expiresAt) {
            this.otpStore.delete(key);
            return false;
        }

        // Check if max attempts exceeded
        if (record.attempts >= this.MAX_ATTEMPTS) {
            this.otpStore.delete(key);
            return false;
        }

        // Increment attempts
        record.attempts++;

        // Check if OTP matches
        if (record.otp === otp) {
            // OTP verified successfully, delete it
            this.otpStore.delete(key);
            return true;
        }

        return false;
    }

    isOTPValid(email: string): boolean {
        const key = `otp_${email}`;
        const record = this.otpStore.get(key);

        if (!record) {
            return false;
        }

        const now = Date.now();

        // Check if OTP has expired
        if (now > record.expiresAt) {
            this.otpStore.delete(key);
            return false;
        }

        return true;
    }

    private cleanupExpiredOTPs(): void {
        const now = Date.now();
        const keysToDelete: string[] = [];

        this.otpStore.forEach((record, key) => {
            if (now > record.expiresAt) {
                keysToDelete.push(key);
            }
        });

        keysToDelete.forEach((key) => {
            this.otpStore.delete(key);
        });
    }

    deleteOTP(email: string): void {
        const key = `otp_${email}`;
        this.otpStore.delete(key);
    }
}
