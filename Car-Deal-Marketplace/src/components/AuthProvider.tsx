"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { saveAccount } from '@/lib/savedAccounts';
import { API_URL, fetchMyFavorites } from '@/lib/api';

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    profile?: any | null;
    setProfile?: (p: any | null) => void;
    favorites?: any[] | null;
    setFavorites?: (f: any[] | null) => void;
    loadFavorites?: () => Promise<any[] | null>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any | null>(null);
    const [favorites, setFavorites] = useState<any[] | null>(null);

    useEffect(() => {
        // Get initial session
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);

            // If we have a logged-in user, load their backend profile (role, flags)
            if (session?.user) {
                                await ensureProfileExistsAndLoad(session.user, session.access_token);
                                // persist a lightweight saved-account entry for quick switching
                                try {
                                    saveAccount({
                                        id: session.user.id,
                                        email: session.user.email || '',
                                        name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || '',
                                        image: (session.user.user_metadata as any)?.avatar_url || undefined,
                                        provider: (session as any)?.provider || undefined,
                                        accessToken: session.access_token || null,
                                        refreshToken: (session as any)?.refresh_token || null,
                                    });
                                } catch (e) { }
            }
        });

        // Subscribe to auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);

            // Ensure profile exists on sign in and load it
            if (event === 'SIGNED_IN' && session?.user) {
                                await ensureProfileExistsAndLoad(session.user, session.access_token);
                                try {
                                    saveAccount({
                                        id: session.user.id,
                                        email: session.user.email || '',
                                        name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || '',
                                        image: (session.user.user_metadata as any)?.avatar_url || undefined,
                                        provider: (session as any)?.provider || undefined,
                                        accessToken: session.access_token || null,
                                        refreshToken: (session as any)?.refresh_token || null,
                                    });
                                } catch (e) { }
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // Helper to ensure profile exists in backend
    // Ensure profile exists on backend and load it into `profile` state
    async function ensureProfileExistsAndLoad(user: User, accessToken: string) {
        try {
            const apiUrl = API_URL;

            // Try to GET the profile first (dealer endpoint returns role/isDealer)
            const dealerResp = await fetch(`${apiUrl}/dealer/profile`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            });

            if (dealerResp.ok) {
                const data = await dealerResp.json();
                setProfile(data);
                return;
            }

            // If dealer profile not found, try broker profile before creating a user
            try {
                const brokerResp = await fetch(`${apiUrl}/broker/profile`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${accessToken}` },
                });
                if (brokerResp.ok) {
                    const brokerData = await brokerResp.json();
                    setProfile(brokerData);
                    return;
                }
            } catch (e) {
                console.warn('Broker profile check failed:', e);
            }

            // If profile not found, create it using metadata (but do NOT force everyone to be SELLER)
            if (dealerResp.status === 404 || !dealerResp.ok) {
                const profileData: any = {
                    id: user.id,
                    email: user.email,
                    name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
                    is_dealer: user.user_metadata?.is_dealer !== undefined ? Boolean(user.user_metadata?.is_dealer) : false,
                    role: (user.user_metadata?.user_type as string) || 'BUYER',
                    is_broker: ((user.user_metadata?.user_type as string) || '').toUpperCase() === 'BROKER',
                    phone: user.user_metadata?.phone || null,
                    profilePicture: (user.user_metadata as any)?.avatar_url || null,
                };

                const createResponse = await fetch(`${apiUrl}/users/profile`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify(profileData),
                });

                if (createResponse.ok) {
                    const created = await createResponse.json();
                    setProfile(created);
                    return;
                } else {
                    console.error('Failed to create profile:', await createResponse.text());
                }
            }
        } catch (error) {
            console.error('Error ensuring/loading profile:', error);
        }
    }

    // Load favorites on demand and cache in provider so pages/components
    // can avoid re-fetching on each navigation.
    async function loadFavorites() {
        try {
            if (favorites !== null) return favorites;
            const data = await fetchMyFavorites();
            setFavorites(Array.isArray(data) ? data : []);
            return data;
        } catch (err) {
            console.error('Error loading favorites:', err);
            setFavorites([]);
            throw err;
        }
    }

    return (
        <AuthContext.Provider value={{ user, session, loading, profile, setProfile, favorites, setFavorites, loadFavorites }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
