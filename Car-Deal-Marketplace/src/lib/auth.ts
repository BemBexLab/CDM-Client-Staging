// src/lib/auth.ts
import { supabase } from './supabaseClient';
import { API_URL } from './api';

export interface AuthUser {
    id: string;
    email: string;
    name?: string;
    avatar_url?: string;
}

/**
 * Sign up with email and password
 */
export async function signUpWithEmail(
    email: string,
    password: string,
    name?: string,
    phone?: string,
    userType?: string,
    isDealer?: boolean
) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name: name || email.split('@')[0], // Store name in user metadata
                ...(phone ? { phone } : {}),
                ...(userType ? { user_type: userType } : {}),
                ...(typeof isDealer === 'boolean' ? { is_dealer: isDealer } : {}),
            },
        },
    });

    if (error) throw error;

    // After signup, upsert profile to users table if session is available
    // (session may not be available if email confirmation is required)
    if (data.user && data.session) {
        await upsertUserProfile(data.user);
    }

    return data;
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) throw error;

    // Upsert profile on login
    if (data.user) {
        await upsertUserProfile(data.user);
    }

    return data;
}

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle(opts?: { role?: string; is_dealer?: boolean }) {
    // Build redirect URL and append optional params so callback can detect intent
    const redirectUrl = new URL(`${window.location.origin}/Auth/callback`);
    if (opts?.role) redirectUrl.searchParams.set('role', opts.role);
    if (typeof opts?.is_dealer === 'boolean') redirectUrl.searchParams.set('is_dealer', String(opts.is_dealer));

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: redirectUrl.toString(),
            queryParams: {
                access_type: 'offline',
                prompt: 'consent',
            },
        },
    });

    if (error) throw error;
    return data;
}

/**
 * Sign out
 */
export async function signOut() {
    try {
        // Do a strict local-only logout by clearing Supabase auth keys from localStorage.
        // Avoid calling supabase.auth.signOut(), because that can revoke refresh tokens we
        // intentionally keep for one-click remember-login.
        if (typeof window !== 'undefined') {
            const keys = Object.keys(window.localStorage);
            for (const key of keys) {
                if (key.startsWith('sb-') && key.includes('-auth-token')) {
                    window.localStorage.removeItem(key);
                }
            }
        }
    } catch (e) {
        throw e;
    }
}

/**
 * Get current session
 */
export async function getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
}

/**
 * Get current user
 */
export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
}

/**
 * Upsert user profile to users (Dealer) table
 * This ensures the users table has a record matching the auth.users.id
 */
async function upsertUserProfile(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }) {
    const profileData = {
        id: user.id, // Must match auth.users.id
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        is_dealer: user.user_metadata?.is_dealer !== undefined ? Boolean(user.user_metadata.is_dealer) : false, // Use metadata or default to false
        role: (user.user_metadata?.user_type as string) || 'BUYER', // Use user_type from metadata or default to BUYER
        is_broker: ((user.user_metadata?.user_type as string) || '').toUpperCase() === 'BROKER',
        phone: user.user_metadata?.phone || null,
        profilePicture: (user.user_metadata as any)?.avatar_url || null,
    };

    // Call your backend API to upsert the profile
    try {
        const session = await supabase.auth.getSession();
        const token = session.data.session?.access_token;

        if (!token) {
            console.warn('No access token available for profile upsert');
            return;
        }

        const apiUrl = API_URL;
        // Upsert via users/profile (POST) remains, but reading is via /dealer/profile
        const response = await fetch(`${apiUrl}/users/profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(profileData),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Failed to upsert user profile:', response.status, errorText);
        } else {
            console.log('Profile upserted successfully');
        }
    } catch (error) {
        console.error('Error upserting user profile:', error);
    }
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: AuthUser | null) => void) {
    const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        const user = session?.user;
        callback(user ? {
            id: user.id,
            email: user.email || '',
            name: user.user_metadata?.name,
            avatar_url: user.user_metadata?.avatar_url,
        } : null);

        // Upsert profile on sign in events
        if (event === 'SIGNED_IN' && session?.user) {
            await upsertUserProfile(session.user);
        }
    });

    return data.subscription;
}
