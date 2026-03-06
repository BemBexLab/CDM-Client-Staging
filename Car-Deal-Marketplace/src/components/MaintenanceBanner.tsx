'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const MAINTENANCE_PASSWORD = 'cdm2026!';

export default function MaintenanceBanner({ children }: { children: React.ReactNode }) {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user has already unlocked
        const unlocked = localStorage.getItem('site_unlocked');
        if (unlocked === 'true') {
            setIsUnlocked(true);
        }
        setIsLoading(false);
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (password === MAINTENANCE_PASSWORD) {
            localStorage.setItem('site_unlocked', 'true');
            setIsUnlocked(true);
            setError('');
        } else {
            setError('Incorrect password. Please try again.');
            setPassword('');
        }
    };

    // Show loading state briefly to check localStorage
    if (isLoading) {
        return null;
    }

    // If unlocked, show the actual site content
    if (isUnlocked) {
        return <>{children}</>;
    }

    // Show maintenance banner
    return (
        <div className="fixed inset-0 z-[9999] bg-[#7800B0] flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full space-y-8">
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <div className="relative w-48 h-24">
                        <Image
                            src="/logo/Logo 1 (1).png"
                            alt="Car Deal Marketplace"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </div>

                {/* Under Maintenance Text */}
                <div className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold text-white">
                        Under Maintenance
                    </h1>
                    <p className="text-white/90 text-lg">
                        We&apos;re currently performing scheduled maintenance. Please check back soon.
                    </p>
                </div>

                {/* Password Form */}
                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter access password"
                            className="w-full px-6 py-3 rounded-full text-center text-black placeholder:text-gray-500 ring-4 ring-white/20 focus:outline-none focus:ring-4 focus:ring-white/40"
                            autoFocus
                        />
                    </div>

                    {error && (
                        <p className="text-red-200 text-sm font-medium">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-white text-[#7800B0] font-bold py-3 px-6 rounded-full hover:bg-gray-100 transition-colors"
                    >
                        Access Site
                    </button>
                </form>

                {/* Footer */}
                <p className="text-white/70 text-sm mt-8">
                    Thank you for your patience.
                </p>
            </div>
        </div>
    );
}
