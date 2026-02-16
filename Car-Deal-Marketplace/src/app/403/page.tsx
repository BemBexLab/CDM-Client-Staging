"use client";

import React from 'react';
import Link from 'next/link';

export default function ForbiddenPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-xl text-center p-8 bg-white rounded shadow">
                <h1 className="text-4xl font-bold text-gray-800">403</h1>
                <p className="mt-4 text-gray-600">You do not have permission to access this page.</p>
                <div className="mt-6">
                    <Link href="/" className="px-4 py-2 bg-[#7800B0] text-white rounded">Go to Home</Link>
                </div>
            </div>
        </div>
    );
}
