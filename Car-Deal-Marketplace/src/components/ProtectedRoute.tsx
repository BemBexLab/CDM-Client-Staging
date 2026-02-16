"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
    const { user, loading, profile } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/Auth/login');
            return;
        }

        // If route requires specific roles and we have a user but no profile yet,
        // wait until profile is loaded. If profile is loaded and role not allowed,
        // redirect to 403.
        if (!loading && user && allowedRoles) {
            if (profile === null) return; // still loading profile
            const userRole = (profile?.role || '').toString().toUpperCase();
            const allowed = allowedRoles.map(r => r.toString().toUpperCase());
            if (!allowed.includes(userRole)) {
                router.push('/403');
            }
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7800B0] mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    // If an allowedRoles list is set and profile is still being loaded, show loader
    if (allowedRoles && profile === null) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7800B0] mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    // Final guard: if allowedRoles provided, ensure current profile role is allowed
    if (allowedRoles && profile) {
        const userRole = (profile?.role || '').toString().toUpperCase();
        const allowed = allowedRoles.map(r => r.toString().toUpperCase());
        if (!allowed.includes(userRole)) {
            return null; // effect will redirect to /403
        }
    }

    return <>{children}</>;
}
