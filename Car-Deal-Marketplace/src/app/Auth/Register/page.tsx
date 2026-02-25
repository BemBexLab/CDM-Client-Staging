"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithGoogle, signInWithEmail } from "@/lib/auth";
import { supabase } from '@/lib/supabaseClient';
import { registerDealer } from "@/lib/api";
import { FaUser, FaEye, FaEyeSlash, FaStore } from "react-icons/fa";

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showChoiceModal, setShowChoiceModal] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    zipCode: "",
    password: "",
    repeatPassword: "",
    role: "BUYER",
    isDealer: false,

  });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    // Keep `isDealer` in sync when the role radio changes
    if (name === "role" && type === "radio") {
      setFormData((prev) => ({
        ...prev,
        role: value,
        isDealer: value === "SELLER",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); // Clear previous error

    const { name, email, password, repeatPassword } = formData;

    // Validate fields
    if (!name || !email || !password || !repeatPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== repeatPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreed) {
      setError("You must agree to the terms of service.");
      return;
    }

    try {
      setLoading(true);
      await registerDealer({
        name: name.trim(),
        email: email.trim(),
        password: password,
        zipCode: formData.zipCode?.trim() || undefined,
        role: formData.role,
        isDealer: formData.isDealer,
      });
      // On success, attempt to sign in so we can redirect based on role
      try {
        await signInWithEmail(email.trim(), password);

        // After sign-in, fetch profile via Supabase session token
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        if (token) {
          const resp = await fetch(`${apiUrl}/dealer/profile`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (resp.ok) {
            const profile = await resp.json();
            const role = (profile.role || '').toString().toUpperCase();
            if (role === 'ADMIN') {
              router.push('/AdminPanel');
            } else if (role === 'SELLER') {
              router.push('/DealerPortal');
            } else {
              router.push('/MyProfile');
            }
          } else {
            router.push('/Auth/login');
          }
        } else {
          router.push('/Auth/login');
        }
      } catch (loginErr) {
        // If auto-login fails, fall back to login page
        console.warn('Auto-login after registration failed:', loginErr);
        router.push('/Auth/login');
      }
    } catch (err: any) {
      // Display the actual error from backend
      const message = err?.message || "An error occurred during registration.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
      // User will be redirected to Google, then back to /auth/callback
    } catch (err: any) {
      console.error("Google signup error:", err);
      setError(err?.message || "Google signup failed.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
        <h1 className="text-2xl font-semibold text-gray-800 text-center mb-8 tracking-wide">
          Create an Account
        </h1>

        {/* Display error if exists */}
        {error && (
          <p className="text-red-500 text-center mb-4 text-sm font-medium">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="relative">
            <input
              type="text"
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full h-12 px-4 pr-12 bg-gray-50 border-0 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
            <FaUser className="absolute right-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="Your email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full h-12 px-4 bg-gray-50 border-0 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
          </div>

          {/* Zip Code */}
          <div>
            <input
              type="text"
              name="zipCode"
              placeholder="Zip code (optional)"
              value={formData.zipCode}
              onChange={handleInputChange}
              className="w-full h-12 px-4 bg-gray-50 border-0 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
          </div>

          {/* Role selection removed from form — this form registers BUYER users only */}
          {/* Buyer registration: phone and user type removed (fixed to BUYER) */}

          {/* Is Dealer Checkbox */}
          {/* <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="isDealer"
              name="isDealer"
              checked={formData.isDealer}
              onChange={handleInputChange}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="isDealer" className="text-sm text-gray-700">
              Register as a Dealer
            </label>
          </div> */}

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full h-12 px-4 pr-12 bg-gray-50 border-0 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
            </button>
          </div>

          {/* Repeat Password */}
          <div className="relative">
            <input
              type={showRepeatPassword ? "text" : "password"}
              name="repeatPassword"
              placeholder="Repeat your password"
              value={formData.repeatPassword}
              onChange={handleInputChange}
              className="w-full h-12 px-4 pr-12 bg-gray-50 border-0 rounded-md text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
            <button
              type="button"
              onClick={() => setShowRepeatPassword(!showRepeatPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              {showRepeatPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
            </button>
          </div>

          {/* Terms checkbox */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 mt-1 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-[#7800B0]"
            />
            <label htmlFor="terms" className="text-sm text-gray-600 leading-5">
              I agree all statements in{" "}
              <Link
                href="/terms"
                className="text-[#7800B0] underline hover:text-black transition-colors duration-200"
              >
                Terms of service
              </Link>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full h-12 bg-[#7800B0] hover:bg-transparent border-2 border-[#7800B0] text-white hover:text-[#7800B0] font-medium rounded-md transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? "SIGNING UP..." : "SIGN UP"}
          </button>
        </form>

        {/* Choice Modal (appears on first visit to this page) */}
        {showChoiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowChoiceModal(false)} />
            <div className="relative bg-white rounded-lg shadow-xl p-6 w-[90%] max-w-2xl mx-auto">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 text-center">Register</h2>
              <p className="text-sm text-gray-600 text-center mb-6">Choose how you'd like to register</p>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setShowChoiceModal(false)}
                  className="flex flex-col items-center gap-3 p-4 border rounded-lg hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-md bg-[#EFE3F5] flex items-center justify-center text-[#7800B0]">
                    <FaUser size={24} />
                  </div>
                  <div className="text-md font-bold text-black">Register as Buyer</div>
                  <div className="text-xs text-gray-600">Continue on this page to create a buyer account</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    // navigate to dealer registration
                    window.location.href = '/Auth/Dealer/Register';
                  }}
                  className="flex flex-col items-center gap-3 p-4 border rounded-lg hover:shadow-md transition"
                >
                  <div className="w-12 h-12 rounded-md bg-[#EFE3F5] flex items-center justify-center text-[#7800B0]">
                    <FaStore size={24} />
                  </div>
                  <div className="text-md font-bold text-black">Register as Dealer</div>
                  <div className="text-xs text-gray-600">Go to dealer registration flow</div>
                </button>
              </div>
              {/* <div className="mt-4 text-center">
                <button className="text-xs text-gray-500 hover:underline" onClick={() => setShowChoiceModal(false)}>Maybe later</button>
              </div> */}
            </div>
          </div>
        )}

        {/* OR divider */}
        <div className="my-6 flex items-center gap-2">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-gray-400 text-xs font-medium">or</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        {/* Google OAuth */}
        <div className="mt-0">
          <button
            type="button"
            onClick={handleGoogleSignup}
            className="w-full h-12 flex items-center justify-center gap-2 bg-white border border-gray-300 text-gray-800 rounded-md shadow-sm hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            <svg className="h-5 w-5" viewBox="0 0 48 48">
              <g>
                <path fill="#4285F4" d="M44.5,20H24v8.5h11.7C34.6,33.9,30,37,24,37c-7.2,0-13-5.8-13-13s5.8-13,13-13c3.1,0,6,.8,8.3,2.3l6.4-6.4C35.4,4.5,29.9,2,24,2C12.4,2,3,11.4,3,23s9.4,21,21,21c10.5,0,20-8,20-21C44.9,22.8,44.7,21.4,44.5,20z" />
                <path fill="#34A853" d="M6.3,14.8l7,5.1C15.3,16.5,19.3,14,24,14c3.1,0,6,.8,8.3,2.3l6.4-6.4C35.4,4.5,29.9,2,24,2C16.5,2,9.8,6.6,6.3,14.8z" />
                <path fill="#FBBC05" d="M24,44c5.5,0,10.2-1.8,13.5-4.9l-6.2-5.1c-1.8,1.2-4.1,1.9-7.3,1.9c-6,0-10.9-3.9-12.7-9.3l-7,5.4C9.8,41.4,16.5,44,24,44z" />
                <path fill="#EA4335" d="M44.5,20H24v8.5h11.7c-1,2.8-3.2,5-6.2,6.6l6.2,5.1c3.6-3.3,5.8-8,5.8-13.2C44.9,22.8,44.7,21.4,44.5,20z" />
              </g>
            </svg>
            Continue with Google
          </button>
        </div>

        {/* Login link */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-sm">
            Have already an account?{" "}
            <Link
              href="/Auth/login"
              className="text-[#7800B0] underline hover:text-black transition-colors duration-200"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}