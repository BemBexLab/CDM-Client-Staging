"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { API_URL } from '@/lib/api';

export default function AuthCallback() {
    const router = useRouter();

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Check if there's an error in the URL params from Supabas
                const urlParams = new URLSearchParams(window.location.search);
                const errorParam = urlParams.get('error');
                const errorDescription = urlParams.get('error_description');

                if (errorParam) {
                    console.error('OAuth error from Supabase:', errorParam, errorDescription);
                    router.push(`/Auth/login?error=${errorParam}&details=${encodeURIComponent(errorDescription || '')}`);
                    return;
                }

                // Wait a moment for Supabase to process the OAuth callback
                // detectSessionInUrl is enabled, so Supabase will extract and store the session
                await new Promise(resolve => setTimeout(resolve, 500));

                // Now get the session from storage
                const { data, error } = await supabase.auth.getSession();

                if (error) {
                    console.error('Error getting session:', error);
                    router.push('/Auth/login?error=auth_failed');
                    return;
                }

                if (data.session && data.session.user) {
                    // Upsert user profile to backend, but do not force Seller for everyone.
                    try {
                        const user = data.session.user;
                        // Allow redirect query params to force role/is_dealer (e.g., from Dealer register)
                        const urlRole = urlParams.get('role');
                        const urlIsDealer = urlParams.get('is_dealer');

                        const profileData = {
                            id: user.id,
                            email: user.email,
                            name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
                            is_dealer: urlIsDealer !== null ? urlIsDealer === 'true' : (user.user_metadata?.is_dealer !== undefined ? Boolean(user.user_metadata.is_dealer) : false),
                            role: (urlRole || (user.user_metadata?.user_type as string) || 'BUYER'),
                            is_broker: ((urlRole || (user.user_metadata?.user_type as string) || '')).toUpperCase() === 'BROKER',
                            phone: user.user_metadata?.phone || null,
                            profilePicture: (user.user_metadata as any)?.avatar_url || null,
                        };

                        const apiUrl = API_URL;
                        const response = await fetch(`${apiUrl}/users/profile`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${data.session.access_token}`,
                            },
                            body: JSON.stringify(profileData),
                        });

                        if (!response.ok) {
                            console.error('Failed to upsert profile:', await response.text());
                        }

                        // Try to load profile to decide redirect
                        try {
                            const profileResp = await fetch(`${apiUrl}/dealer/profile`, {
                                method: 'GET',
                                headers: { 'Authorization': `Bearer ${data.session.access_token}` },
                            });
                            if (profileResp.ok) {
                                const profile = await profileResp.json();
                                const role = (profile.role || '').toString().toUpperCase();
                                if (role === 'ADMIN') {
                                    router.push('/AdminPanel');
                                } else if (role === 'SELLER') {
                                    router.push('/DealerPortal');
                                } else {
                                    router.push('/');
                                }
                            } else {
                                // try broker profile
                                try {
                                    const brokerResp = await fetch(`${apiUrl}/broker/profile`, {
                                        method: 'GET',
                                        headers: { 'Authorization': `Bearer ${data.session.access_token}` },
                                    });
                                    if (brokerResp.ok) {
                                        router.push('/BrokerPortal/Profile');
                                    } else {
                                        router.push('/');
                                    }
                                } catch (brokerErr) {
                                    console.error('Failed to fetch broker profile after OAuth:', brokerErr);
                                    router.push('/');
                                }
                            }
                        } catch (err) {
                            console.error('Failed to fetch profile after OAuth:', err);
                            router.push('/');
                        }
                    } catch (profileError) {
                        console.error('Profile upsert error:', profileError);
                        // Don't block login if profile upsert fails — send user to home
                        router.push('/');
                    }
                } else {
                    // No session found, redirect to login
                    console.warn('No session found after OAuth callback');
                    router.push('/Auth/login');
                }
            } catch (error) {
                console.error('Callback error:', error);
                router.push('/Auth/login?error=auth_failed');
            }
        };

        handleCallback();
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Completing authentication...</p>
            </div>
        </div>
    );
}
