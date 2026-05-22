"use client";
import type React from "react";
import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function ForgotPasswordForm() {
    const [step, setStep] = useState<"email" | "verify" | "reset">("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string>("");
    const [otpTimer, setOtpTimer] = useState(0);
    const router = useRouter();
    const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccessMessage("");

        if (!email) {
            setError("Please enter your email address.");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            const response = await fetch(`${apiUrl}/auth/forgot-password/send-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to send OTP. Please try again.");
                return;
            }

            setSuccessMessage("OTP sent to your email. Please check your inbox.");
            setStep("verify");

            // Start timer for OTP expiry (5 minutes = 300 seconds)
            setOtpTimer(300);
            timerIntervalRef.current = setInterval(() => {
                setOtpTimer((prev) => {
                    if (prev <= 1) {
                        if (timerIntervalRef.current) {
                            clearInterval(timerIntervalRef.current);
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (err: any) {
            setError(err?.message || "An error occurred while sending OTP.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccessMessage("");

        if (!otp || otp.length !== 6) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        if (!newPassword || !confirmPassword) {
            setError("Please enter and confirm your new password.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        try {
            setLoading(true);
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
            const response = await fetch(`${apiUrl}/auth/forgot-password/reset`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, newPassword }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to reset password. Please try again.");
                return;
            }

            setSuccessMessage("Password reset successfully! Redirecting to login...");
            if (timerIntervalRef.current) {
                clearInterval(timerIntervalRef.current);
            }

            setTimeout(() => {
                router.push("/Auth/login");
            }, 2000);
        } catch (err: any) {
            setError(err?.message || "An error occurred while resetting password.");
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setError("");
        setSuccessMessage("");
        await handleSendOTP(new Event("submit") as any);
    };

    const formatTimer = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
                <h1 className="text-2xl font-semibold text-gray-800 text-center mb-2">Reset Password</h1>
                <p className="text-center text-gray-600 text-sm mb-6">
                    {step === "email" && "Enter your email to receive an OTP"}
                    {step === "verify" && "Enter the OTP and set your new password"}
                    {step === "reset" && "Your password has been reset"}
                </p>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                        <p className="text-red-600 text-sm">{error}</p>
                    </div>
                )}

                {successMessage && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                        <p className="text-green-600 text-sm">{successMessage}</p>
                    </div>
                )}

                {/* Step 1: Email Input */}
                {step === "email" && (
                    <form onSubmit={handleSendOTP} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full h-12 px-4 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
                                disabled={loading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full h-12 bg-[#7800B0] hover:bg-[#6a0099] text-white font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            disabled={loading}
                        >
                            {loading ? "SENDING..." : "SEND OTP"}
                        </button>
                    </form>
                )}

                {/* Step 2 & 3: OTP Verification and Password Reset */}
                {step === "verify" && (
                    <form onSubmit={handleVerifyOTP} className="space-y-6">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">Enter OTP</label>
                                {otpTimer > 0 && <span className="text-xs text-gray-500">Expires in {formatTimer(otpTimer)}</span>}
                                {otpTimer === 0 && <span className="text-xs text-red-500">OTP Expired</span>}
                            </div>
                            <input
                                type="text"
                                placeholder="000000"
                                value={otp}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                                    setOtp(val);
                                }}
                                maxLength={6}
                                className="w-full h-12 px-4 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 text-center tracking-widest"
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full h-12 px-4 pr-12 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full h-12 px-4 pr-12 bg-gray-50 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((s) => !s)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showConfirmPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full h-12 bg-[#7800B0] hover:bg-[#6a0099] text-white font-medium rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            disabled={loading || otpTimer === 0}
                        >
                            {loading ? "RESETTING..." : "RESET PASSWORD"}
                        </button>

                        <div className="text-center">
                            <p className="text-gray-600 text-sm">
                                Didn&apos;t receive OTP?{" "}
                                <button
                                    type="button"
                                    onClick={handleResendOTP}
                                    disabled={loading || otpTimer > 0}
                                    className="text-[#7800B0] underline hover:text-black disabled:text-gray-400"
                                >
                                    Resend OTP
                                </button>
                            </p>
                        </div>
                    </form>
                )}

                <div className="mt-8 text-center">
                    <p className="text-gray-600 text-sm">
                        <Link href="/Auth/login" className="text-[#7800B0] underline hover:text-black">
                            Back to Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
