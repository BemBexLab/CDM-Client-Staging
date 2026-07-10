import React from 'react';

const CARD_MIN_WIDTH = 260; // px - adjust this to change min card width in the responsive grid

export default function CarCardSkeleton() {
    return (
        <div className="group w-full bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full animate-pulse">
            {/* Image skeleton with aspect ratio */}
            <div className="relative mt-2 px-2 w-full" style={{ aspectRatio: '16/10' }}>
                <div className="w-full h-full bg-gray-200 rounded-xl"></div>
                {/* Location badge skeleton */}
                <div className="absolute left-3 top-3 bg-gray-100 h-6 w-24 rounded-full"></div>
                {/* Phone button skeleton */}
                <div className="absolute top-3 right-16 p-2 bg-gray-100 rounded-full w-11 h-11"></div>
                {/* Heart button skeleton */}
                <div className="absolute top-3 right-3 p-2 bg-gray-100 rounded-full w-9 h-9"></div>
            </div>

            {/* Content skeleton */}
            <div className="p-4 flex flex-col grow justify-between">
                <div>
                    {/* Title skeleton */}
                    <div className="h-5 bg-gray-200 rounded w-full mb-2"></div>

                    {/* Mileage and price skeleton */}
                    <div className="flex items-start justify-between">
                        <div className="text-sm">
                            <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                            <div className="h-5 bg-gray-200 rounded w-24"></div>
                        </div>
                        <div className="text-right">
                            <div className="h-6 bg-gray-200 rounded w-28 mb-1"></div>
                            <div className="h-3 bg-gray-200 rounded w-20"></div>
                        </div>
                    </div>
                </div>

                {/* Button skeleton */}
                <div className="mt-4 w-full h-9 bg-gray-200 rounded-full"></div>
            </div>

            {/* Footer skeleton */}
            <div className="px-4 py-3 bg-gray-100 rounded-b-2xl flex items-center gap-2">
                <div className="h-4 w-4 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
        </div>
    );
}

export function CarCardGridSkeleton({ count = 12 }: { count?: number }) {
    return (
        <div className="w-full flex flex-col items-start px-4">
            <style>{`
                .car-card-image { aspect-ratio: 16/10; width: 100%; }
                @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
                .car-grid { grid-template-columns: repeat(auto-fit, minmax(${CARD_MIN_WIDTH}px, 1fr)); }
                @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
                @media (min-width: 1024px) { .car-grid { grid-template-columns: repeat(2, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
                @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(3, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
                @media (min-width: 1550px) { .car-grid { grid-template-columns: repeat(4, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
            `}</style>
            <div className="grid gap-6 w-full items-stretch car-grid">
                {Array.from({ length: count }).map((_, i) => (
                    <CarCardSkeleton key={i} />
                ))}
            </div>
        </div>
    );
}
