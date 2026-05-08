"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { FaHeart, FaPhone } from "react-icons/fa";
import { fetchLeaseListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "@/app/AllCars/components/CarCards/LeadForm";
import { CarCardGridSkeleton } from "@/app/AllCars/components/CarCards/CarCardSkeleton";

interface VehicleImage { id: string; imageUrl: string; sortOrder: number }
interface CarListing { id: any; dealerId?: string; year?: number; make?: string; model?: string; trim?: string; price?: number; monthlyPayment?: number; images?: (string | VehicleImage)[]; photos?: (string | VehicleImage)[]; locationCity?: string | null; locationState?: string | null; locationCountry?: string | null }

type Props = any

export default function CarCardGridLease({
    priceRange,
    currentPage: initialPage = 1,
    onFilteredCount,
    onPaginationChange,
    onPageChange,
    makes = [],
    models = [],
    yearRange = { min: null, max: null },
    conditions = [],
    engines = [],
    bodyTypes = [],
    mileageRange = null,
    sortBy = 'Best match',
    location = null,
}: Props) {
    const [carListings, setCarListings] = useState<CarListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(1);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [showPopup, setShowPopup] = useState(false);
    const [selectedListingId, setSelectedListingId] = useState<any>(null);
    const router = useRouter();
    const { user } = useAuth();

    // simple image resolver
    const resolveImage = (c: CarListing) => {
        const raw = (c.images && c.images.length > 0) ? c.images[0] : (c.photos && c.photos.length > 0 ? c.photos[0] : null);
        if (!raw) return '/AllCars/carskeletonimage.webp';
        if (typeof raw === 'string') return raw;
        return (raw as any).imageUrl || (raw as any).url || '/AllCars/carskeletonimage.webp';
    };

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                setLoading(true);

                // Build filters object from props
                const filters: any = {};
                if (makes && makes.length > 0) filters.makes = makes;
                if (models && models.length > 0) filters.models = models;
                if (yearRange?.min !== null && yearRange?.min !== undefined) filters.minYear = yearRange.min;
                if (yearRange?.max !== null && yearRange?.max !== undefined) filters.maxYear = yearRange.max;
                if (priceRange && priceRange[0] !== undefined) filters.minMonthlyPayment = priceRange[0];
                if (priceRange && priceRange[1] !== undefined) filters.maxMonthlyPayment = priceRange[1];

                const resp = await fetchLeaseListingsPaginated(currentPage, 12, Object.keys(filters).length > 0 ? filters : undefined);
                const data = resp?.data || [];
                const meta = resp?.meta || {};
                if (cancelled) return;
                setCarListings(data);
                setTotalPages(meta.totalPages || 1);
                setLoading(false);
                onFilteredCount?.(meta.total || data.length);
                onPaginationChange?.({
                    currentPage,
                    itemsPerPage: 12,
                    totalCount: meta.total || data.length,
                    startIndex: (currentPage - 1) * 12 + 1,
                    endIndex: Math.min(currentPage * 12, meta.total || data.length)
                });
            } catch (e: any) {
                if (!cancelled) {
                    setError(e?.message || String(e));
                    setCarListings([]);
                    setLoading(false);
                }
            }
        })();
        return () => { cancelled = true };
    }, [currentPage, makes, models, yearRange, priceRange]);

    // Sync currentPage when initialPage prop changes
    useEffect(() => {
        if (initialPage !== currentPage) {
            setCurrentPage(initialPage);
        }
    }, [initialPage]);

    useEffect(() => { (async () => { try { const { data } = await supabase.auth.getSession(); const token = data.session?.access_token; if (!token) return; const favs = await fetchMyFavorites(); setFavoriteIds(new Set(favs.map((f: any) => String(f.listingId)))); } catch (e) { } })(); }, []);

    const toggleFavorite = async (listingId: any, e?: React.MouseEvent) => {
        e?.stopPropagation();
        const id = String(listingId);
        const isFav = favoriteIds.has(id);
        // optimistic
        setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.delete(id); else c.add(id); return c });
        try {
            const { data } = await supabase.auth.getSession(); if (!data.session) { setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.add(id); else c.delete(id); return c }); router.push('/Auth/login'); return; }
            if (isFav) await removeFavoriteByListing(id); else await createFavorite(id);
        } catch (err) { setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.add(id); else c.delete(id); return c }); }
    };

    if (loading) return <CarCardGridSkeleton count={12} />;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!carListings || carListings.length === 0) return <div className="p-6 text-gray-500">No listings available.</div>;

    // derive availability counts per make/model/trim when backend doesn't provide one
    const availabilityMap: Record<string, number> = {};
    carListings.forEach((c) => {
        const key = `${(c.make || '').toString().toLowerCase()}|${(c.model || '').toString().toLowerCase()}|${(c.trim || '').toString().toLowerCase()}`;
        availabilityMap[key] = (availabilityMap[key] || 0) + 1;
    });

    return (
        <div className="max-w-[1300px] mx-auto p-4 m-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {carListings.map((car) => {
                    const image = resolveImage(car);
                    // Prefer DB `deals_available` (mapped to `dealsAvailable`) when present.
                    let explicitCount: number | undefined = undefined;
                    const rawDeals = (car as any).dealsAvailable ?? (car as any).deals_available ?? (car as any).availability?.count ?? (car as any).availableCount;
                    if (rawDeals !== undefined && rawDeals !== null) {
                        const parsed = typeof rawDeals === 'string' ? parseInt(String(rawDeals).replace(/[^0-9]/g, ''), 10) : Number(rawDeals);
                        explicitCount = Number.isFinite(parsed) && !Number.isNaN(parsed) ? parsed : undefined;
                    }
                    const key = `${(car.make || '').toString().toLowerCase()}|${(car.model || '').toString().toLowerCase()}|${(car.trim || '').toString().toLowerCase()}`;
                    const availCount = explicitCount ?? availabilityMap[key] ?? 1;
                    return (
                        <div
                            key={car.id}
                            className="rounded-xl border border-[#EEEEEE] overflow-hidden shadow-md hover:shadow-lg cursor-pointer transition-all"
                            onClick={() => router.push(`/LeaseDeals/${car.id}`)}
                            role="link"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    router.push(`/LeaseDeals/${car.id}`);
                                }
                            }}
                        >
                            <div className="p-3 pb-0">
                                <span className="inline-flex items-center text-md font-semibold text-[#7800B0]">{availCount} Available</span>
                            </div>
                            <div className="px-3 pb-3">
                                <div className="aspect-[4/3] relative">
                                    <Image src={image} alt={`${car.make} ${car.model}`} fill className="object-contain" />
                                    {/* <button onClick={(e) => toggleFavorite(car.id, e)} className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md">
                                        <FaHeart className={`${favoriteIds.has(String(car.id)) ? 'text-red-500' : 'text-gray-400'}`} />
                                    </button> */}
                                </div>
                            </div>
                            <div className="px-3">
                                <h3 className="font-semibold text-md text-[#282828] mb-1 leading-tight text-center">{car.year ? `${car.year} ` : ''}{car.make} {car.model}</h3>
                                <p className="text-xs text-[#282828] text-center">{car.trim || ''}</p>
                                <div className="bg-black w-full h-[0.5px] my-4" />
                                <div className="space-y-1 text-center mb-2">
                                    <p className="font-semibold text-md text-[#282828]">From {car.price ? ('$' + new Intl.NumberFormat('en-US').format(car.price)) : (car.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(car.monthlyPayment))) : '')} per month</p>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="flex gap-2 mt-10 w-full justify-center">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button key={page} onClick={() => { setCurrentPage(page); onPageChange?.(page); }} className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page ? "bg-[#7800B0] text-white" : "hover:bg-[#7800B0]/10"}`}>
                        {String(page).padStart(2, "0")}
                    </button>
                ))}
            </div>
        </div>
    );
}
