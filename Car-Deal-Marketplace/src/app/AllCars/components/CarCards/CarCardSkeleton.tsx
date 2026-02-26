import React from 'react';

export default function CarCardSkeleton() {
    return (
        <div className="w-[280px] h-[420px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col animate-pulse">
            {/* Image skeleton */}
            <div className="relative mt-4 px-2">
                <div className="w-full h-[150px] bg-gray-200 rounded-lg"></div>
                {/* Heart icon skeleton */}
                <div className="absolute top-3 right-3 p-2 bg-gray-100 rounded-full w-9 h-9"></div>
            </div>

            {/* Content skeleton */}
            <div className="p-4 flex flex-col grow justify-between">
                <div className="space-y-3">
                    {/* Title skeleton */}
                    <div className="h-5 bg-gray-200 rounded w-full"></div>

                    {/* Mileage and price skeleton */}
                    <div className="flex justify-between items-baseline">
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                        <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </div>

                    {/* Engine skeleton */}
                    <div className="h-4 bg-gray-200 rounded w-32"></div>

                    {/* Dealer info skeleton */}
                    <div className="mt-2 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-28"></div>
                        <div className="h-3 bg-gray-200 rounded w-24"></div>
                    </div>
                </div>

                {/* Button skeleton */}
                <div className="w-full h-10 bg-gray-200 rounded-full my-5"></div>
            </div>
        </div>
    );
}

export function CarCardGridSkeleton({ count = 12 }: { count?: number }) {
    return (
        <div className="w-full flex flex-col items-center">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 [@media(min-width:1900px)]:grid-cols-4 [@media(min-width:2100px)]:grid-cols-5 [@media(min-width:2300px)]:grid-cols-6 [@media(min-width:2700px)]:grid-cols-7 gap-6 place-items-center w-full">
                {Array.from({ length: count }).map((_, i) => (
                    <CarCardSkeleton key={i} />
                ))}
            </div>
        </div>
    );
}
