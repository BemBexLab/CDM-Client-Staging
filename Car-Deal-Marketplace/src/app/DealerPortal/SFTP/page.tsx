"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { getDealerProfile } from '@/lib/api';
const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export default function SftpSetup() {
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [existingSftpUsername, setExistingSftpUsername] = useState<string | null>(null);
    const [existingSftpPassword, setExistingSftpPassword] = useState<string | null>(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(false);
    const [available, setAvailable] = useState<boolean | null>(null);

    // Change password states
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [changingPassword, setChangingPassword] = useState(false);
    const [changePasswordSuccess, setChangePasswordSuccess] = useState(false);
    const [changePasswordError, setChangePasswordError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Basic validation
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (username.length < 3) {
            setError('Username must be at least 3 characters');
            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Get current session access token and include it in Authorization header
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) console.warn('Error getting session for SFTP creation', sessionError);

            const headers: any = { 'Content-Type': 'application/json' };
            if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;

            const res = await fetch(`${API_URL}/dealer/sftp/create`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ username, password }),
            });

            if (res.ok) {
                setSuccess(true);
                // After successful creation, refresh profile to pick up sftpUsername
                try {
                    const profile = await getDealerProfile();
                    if (profile?.sftpUsername) setExistingSftpUsername(profile.sftpUsername);
                    if (profile?.sftpPassword) setExistingSftpPassword(profile.sftpPassword);
                } catch (e) {
                    // ignore
                }
            } else {
                const text = await res.text();
                let msg = text;
                try { msg = JSON.parse(text).message || JSON.parse(text).error || text; } catch { }
                setError(msg || 'Failed to create SFTP account');
            }
        } catch (err: any) {
            setError(err?.message || 'Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Debounced username availability check
    useEffect(() => {
        let t: any = null;
        if (!username || username.length < 3) {
            setAvailable(null);
            return;
        }
        setChecking(true);
        t = setTimeout(async () => {
            try {
                const res = await fetch(`${API_URL}/dealer/sftp/check?username=${encodeURIComponent(username)}`);
                if (res.ok) {
                    const json = await res.json();
                    setAvailable(!!json.available);
                    if (json.available === false) setError('Username already in use. Please choose a unique username.');
                    else setError('');
                } else {
                    setAvailable(null);
                }
            } catch (err) {
                setAvailable(null);
            } finally {
                setChecking(false);
            }
        }, 450);

        return () => { clearTimeout(t); };
    }, [username]);

    // Load dealer profile on mount to check existing sftpUsername
    useEffect(() => {
        let mounted = true;
        (async () => {
            setLoadingProfile(true);
            try {
                const profile = await getDealerProfile();
                if (mounted && profile?.sftpUsername) {
                    setExistingSftpUsername(profile.sftpUsername);
                    if (profile?.sftpPassword) setExistingSftpPassword(profile.sftpPassword);
                }
            } catch (err) {
                // ignore silently — user might not be authenticated
            } finally {
                if (mounted) setLoadingProfile(false);
            }
        })();
        return () => { mounted = false; };
    }, []);

    // Handle password change
    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (newPassword !== confirmNewPassword) {
            setChangePasswordError('Passwords do not match');
            return;
        }

        if (newPassword.length < 8) {
            setChangePasswordError('Password must be at least 8 characters');
            return;
        }

        setChangingPassword(true);
        setChangePasswordError('');
        setChangePasswordSuccess(false);

        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) console.warn('Error getting session for password change', sessionError);

            const headers: any = { 'Content-Type': 'application/json' };
            if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;

            const res = await fetch(`${API_URL}/dealer/sftp/change-password`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ newPassword }),
            });

            if (res.ok) {
                setChangePasswordSuccess(true);
                setExistingSftpPassword(newPassword);
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                const text = await res.text();
                let msg = text;
                try { msg = JSON.parse(text).message || JSON.parse(text).error || text; } catch { }
                setChangePasswordError(msg || 'Failed to change password');
            }
        } catch (err: any) {
            setChangePasswordError(err?.message || 'Network error. Please try again.');
        } finally {
            setChangingPassword(false);
        }
    };

    // If profile is loading, show minimal placeholder (prevent flicker)
    // if (loadingProfile) {
    //     return (
    //         <div className="max-w-2xl mx-auto p-6">
    //             <div className="bg-white rounded-xl shadow-md p-6">Loading…</div>
    //         </div>
    //     );
    // }

    // If dealer already has an SFTP username saved in DB, show credentials (host/port/username)
    if (existingSftpUsername && !success) {
        return (
            <div className="max-w-2xl mx-auto p-6">
                <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
                    <h2 className="text-2xl font-bold text-green-800 mb-4">✅ SFTP Account</h2>
                    <div className="space-y-3 text-green-700">
                        <p><span className="font-semibold">Host:</span> {process.env.NEXT_PUBLIC_SFTP_HOST || 'sftp.cardealmarketplace.com'}</p>
                        <p><span className="font-semibold">Port:</span> {process.env.NEXT_PUBLIC_SFTP_PORT || '22'}</p>
                        <p><span className="font-semibold">Username:</span> {existingSftpUsername}</p>
                        <p><span className="font-semibold">Password:</span> {existingSftpPassword ?? <em className="text-gray-600">(hidden)</em>}</p>
                        <p className="text-sm italic mt-4">
                            ⚠️ These are the SFTP credentials stored for your account. Keep them secure.
                        </p>
                    </div>
                </div>

                {/* Change Password Section */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Change SFTP Password</h2>

                    {changePasswordSuccess && (
                        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                            ✅ Password updated successfully
                        </div>
                    )}

                    {changePasswordError && (
                        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
                            {changePasswordError}
                        </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <div>
                            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                                New Password *
                            </label>
                            <input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black"
                                placeholder="••••••••"
                                required
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                At least 8 characters
                            </p>
                        </div>

                        <div>
                            <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 mb-1">
                                Confirm New Password *
                            </label>
                            <input
                                id="confirmNewPassword"
                                type="password"
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={changingPassword}
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                            {changingPassword ? 'Changing Password...' : 'Change Password'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="max-w-2xl mx-auto p-6">
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                    <h2 className="text-2xl font-bold text-green-800 mb-4">✅ SFTP Account Created!</h2>
                    <div className="space-y-3 text-green-700">
                        <p><span className="font-semibold">Host:</span> {process.env.NEXT_PUBLIC_SFTP_HOST || 'sftp.cardealmarketplace.com'}</p>
                        <p><span className="font-semibold">Port:</span> {process.env.NEXT_PUBLIC_SFTP_PORT || '22'}</p>
                        <p><span className="font-semibold">Username:</span> {username}</p>
                        <p><span className="font-semibold">Password:</span> {password}</p>
                        <p className="text-sm italic mt-4">
                            ⚠️ Save these credentials now. They are stored in your account and visible here.
                        </p>
                    </div>
                    {/* <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                        Create Another Account
                    </button> */}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column - Setup Form */}
                    <div className="border-2 border-[#7800B0] rounded-2xl p-8 bg-gray-50">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">SFTP Account Setup</h1>
                        <p className="text-gray-600 text-sm mb-6">
                            Create Secure SFTP Credentials To Upload Inventory Files And Images.
                        </p>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                                    SFTP Username
                                </label>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7800B0] focus:outline-none text-black placeholder-gray-400"
                                    placeholder="David james"
                                    required
                                />
                                <p className="mt-1 text-xs text-gray-600">
                                    Letters And Numbers Only (3-30 Characters). This Will Be Your Folder Name.
                                </p>
                                <p className="mt-1 text-xs">
                                    {checking ? (
                                        <span className="text-gray-500">Checking availability…</span>
                                    ) : available === true ? (
                                        <span className="text-green-600">✓ Username is available</span>
                                    ) : available === false ? (
                                        <span className="text-red-600">Username already in use</span>
                                    ) : null}
                                </p>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7800B0] focus:outline-none text-black placeholder-gray-400"
                                    placeholder="••••••••••"
                                    required
                                />
                                <p className="mt-1 text-xs text-gray-600">
                                    At Least 8 Characters. Store This Securely — It Cannot Be Recovered.
                                </p>
                            </div>

                            <div>
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7800B0] focus:outline-none text-black placeholder-gray-400"
                                    placeholder="••••••••••"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#7800B0] text-white py-3 px-4 rounded-lg hover:bg-[#5a0080] disabled:opacity-50 disabled:cursor-not-allowed font-semibold mt-6 transition-colors"
                            >
                                {loading ? 'Creating Account...' : 'Create SFTP Account'}
                            </button>
                        </form>
                    </div>

                    {/* Right Column - Instructions */}
                    <div className="border-2 border-[#7800B0] rounded-2xl p-8 bg-gray-50">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">How to Use SFTP</h2>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-[#7800B0] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-gray-700 text-sm">Use FileZilla Or Any SFTP Client</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-[#7800B0] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-gray-700 text-sm">Host: Sftp.Cardealmarketplace.Com</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-[#7800B0] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-gray-700 text-sm">Upload CSVs To Inbound/Inventory/</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-[#7800B0] mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-gray-700 text-sm">Upload Images To Inbound/Photos/</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}