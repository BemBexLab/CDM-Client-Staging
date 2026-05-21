"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { FaHeart, FaPhone } from "react-icons/fa";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { getPublicLeaseConfig } from '@/lib/api';
import { fetchLeaseListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "@/app/LeaseDeals/components/LeadForm";
import { CarCardGridSkeleton } from "@/app/AllCars/components/CarCards/CarCardSkeleton";

interface VehicleImage { id: string; imageUrl: string; sortOrder: number }
interface CarListing { id: any; dealerId?: string; year?: number; make?: string; model?: string; trim?: string; price?: number; monthlyPayment?: number; images?: (string | VehicleImage)[]; photos?: (string | VehicleImage)[]; locationCity?: string | null; locationState?: string | null; locationCountry?: string | null; dealsAvailable?: any; description?: string; dueAtSigning?: number; leaseTermMonths?: number; mileagePerYear?: number; dealer?: { id: string; name: string; email: string; phone: string }; broker?: { id: string; name: string; email: string; phone: string } }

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
    const [showLeadForm, setShowLeadForm] = useState(false);
    const [modalImageIndex, setModalImageIndex] = useState(0);
    const modalRef = useRef<HTMLDivElement | null>(null);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [touchEndX, setTouchEndX] = useState<number | null>(null);
    const [publicTelPhone, setPublicTelPhone] = useState<string | null>(null);
    const router = useRouter();
    const { user } = useAuth();
    const FAKE_DEALER_DISPLAY = '(833) 726-1126';
    const FAKE_DEALER_TEL = '8337261126';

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

                // Ensure we only show Active lease listings (backend supports `status` query param)
                filters.status = 'Active';
                const resp = await fetchLeaseListingsPaginated(currentPage, 12, filters);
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

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const resp = await getPublicLeaseConfig();
                const raw = resp?.contactNumber ?? resp?.contact_number ?? '';
                if (!mounted) return;
                const digits = String(raw || '').replace(/\D/g, '');
                if (digits) setPublicTelPhone(digits);
            } catch (err) {
                // ignore
            }
        })();
        return () => { mounted = false; };
    }, []);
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

    // close modal helper and escape handler (closes details modal and lead form)
    const closeModal = () => { setShowPopup(false); setSelectedListingId(null); setShowLeadForm(false); };

    useEffect(() => {
        if (!showPopup && !showLeadForm) {
            document.body.style.overflow = '';
            return;
        }
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    }, [showPopup, showLeadForm]);

    // reset modal image and focus when opening either modal
    useEffect(() => {
        if (showPopup || showLeadForm) {
            setModalImageIndex(0);
            setTimeout(() => { modalRef.current?.focus?.(); }, 50);
        }
    }, [showPopup, showLeadForm, selectedListingId]);

    const prevImage = () => {
        if (!galleryImages || galleryImages.length === 0) return;
        setModalImageIndex((i) => (i <= 0 ? galleryImages.length - 1 : i - 1));
    };

    const nextImage = () => {
        if (!galleryImages || galleryImages.length === 0) return;
        setModalImageIndex((i) => (i >= galleryImages.length - 1 ? 0 : i + 1));
    };

    const handleTouchStart = (e: React.TouchEvent) => { setTouchEndX(null); setTouchStartX(e.targetTouches[0].clientX); };
    const handleTouchMove = (e: React.TouchEvent) => { setTouchEndX(e.targetTouches[0].clientX); };
    const handleTouchEnd = () => {
        if (touchStartX === null || touchEndX === null) return;
        const delta = touchStartX - touchEndX;
        const THRESHOLD = 40;
        if (delta > THRESHOLD) nextImage();
        else if (delta < -THRESHOLD) prevImage();
        setTouchStartX(null); setTouchEndX(null);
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

    const truncateTitle = (c: CarListing) => {
        const title = `${c.year ? `${c.year} ` : ''}${c.make || ''} ${c.model || ''}`.trim();
        const MAX = 28;
        if (!title) return '';
        return title.length <= MAX ? title : title.slice(0, MAX - 3) + '...';
    };

    const formatLocation = (c: CarListing) => {
        const parts: string[] = [];
        if (c.locationCity) parts.push(c.locationCity);
        if (c.locationState) parts.push(c.locationState);
        if (c.locationCountry) parts.push(c.locationCountry);
        if (parts.length) return parts.join(', ');
        return 'Unknown location';
    };

    const selectedListing = carListings.find((c) => String(c.id) === String(selectedListingId)) ?? null;

    const galleryImages = selectedListing ? ((selectedListing.images ?? selectedListing.photos ?? []) as any[])
        .map(img => typeof img === 'string' ? img : (img as any).imageUrl || (img as any).url)
        .filter(Boolean) : [];

    const selectedAvailability = selectedListing ? (() => {
        const raw = (selectedListing as any).dealsAvailable ?? (selectedListing as any).deals_available ?? (selectedListing as any).availability?.count ?? (selectedListing as any).availableCount;
        if (raw !== undefined && raw !== null) {
            const parsed = typeof raw === 'string' ? parseInt(String(raw).replace(/[^0-9]/g, ''), 10) : Number(raw);
            if (Number.isFinite(parsed) && !Number.isNaN(parsed)) return parsed;
        }
        const key = `${(selectedListing.make || '').toString().toLowerCase()}|${(selectedListing.model || '').toString().toLowerCase()}|${(selectedListing.trim || '').toString().toLowerCase()}`;
        return availabilityMap[key] ?? 0;
    })() : 0;

    return (
        <div className="w-full flex flex-col items-start">
            <style>{`
                .car-card-image { aspect-ratio: 16/10; width: 100%; }
                @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
                .car-grid { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
                @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(260px, 1fr)); } }
                @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(3, minmax(260px, 1fr)); } }
                @media (min-width: 1550px) { .car-grid { grid-template-columns: repeat(4, minmax(260px, 1fr)); } }

                /* Modal gallery/thumb styles */
                .lease-modal-thumb { flex: 0 0 auto; }
                @media (max-width: 640px) {
                    .lease-modal {
                        border-radius: 1rem;
                        width: calc(100% - 32px);
                        max-width: calc(100% - 32px);
                        margin: 0 16px;
                        padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));
                    }
                }
            `}</style>

            <div className="grid gap-6 w-full items-stretch car-grid">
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
                    const availCount = explicitCount ?? availabilityMap[key] ?? 0;



                    return (
                        <div key={car.id} className="group cursor-pointer w-full" role="link" tabIndex={0}
                            onClick={() => { setSelectedListingId(car.id); setShowPopup(true); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') { setSelectedListingId(car.id); setShowPopup(true); } }}
                        >
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col h-full">
                                <div className="relative mt-0 px-2 w-full car-card-image">
                                    <Image src={image} alt={`${car.make} ${car.model}`} fill className="object-cover" />
                                    {/* <div className="absolute left-3 top-3 bg-white/90 text-xs text-gray-600 px-3 py-1 rounded-full flex items-center gap-1">
                                        {availCount > 0 ? `${availCount} Available` : 'No deals available'}
                                    </div> */}
                                </div>

                                <div className="p-4 flex flex-col grow justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-2 text-base">{truncateTitle(car)}</h3>

                                        <div className="flex items-start justify-between">
                                            <div className="text-sm text-gray-700 mt-0.5">
                                                {car.trim && <div className="text-md text-gray-800 mb-1">{car.trim.length > 24 ? car.trim.slice(0, 22) + '...' : car.trim}</div>}
                                                <div className="font-bold">{car.mileage ? new Intl.NumberFormat('en-US').format(car.mileage) + ' mi' : ''}</div>
                                                {car.leaseTermMonths !== undefined && car.leaseTermMonths !== null && (
                                                    <div className="text-xs text-gray-500 mt-1">Term: {car.leaseTermMonths} months</div>
                                                )}
                                            </div>

                                            <div className="text-right">
                                                <div className="text-xl font-bold text-[#7800B0]">{car.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(car.monthlyPayment))) : (car.price ? ('$' + new Intl.NumberFormat('en-US').format(car.price)) : '')}</div>
                                                <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedListingId(car.id); setShowPopup(true); }} className="text-xs text-gray-500 flex items-center hover:text-[#7800B0] hover:underline cursor-pointer" aria-label="View details">
                                                    <IoMdInformationCircleOutline size={13} className="mr-1" />Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex w-full gap-2">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                try {
                                                    sessionStorage.setItem('checkoutListing', JSON.stringify(car));
                                                } catch (err) { }
                                                router.push('/LeaseDeals/Checkout');
                                            }}
                                            className="w-full cursor-pointer bg-[#7800B0] text-white py-2 px-2 rounded-full text-xs font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
                                        >
                                            Reserve Now
                                        </button>

                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); setSelectedListingId(car.id); setShowPopup(false); setShowLeadForm(true); }}
                                            className="w-full cursor-pointer bg-transparent text-[#7800B0] py-2 px-2 rounded-full text-xs font-medium hover:bg-[#7800B0] hover:text-white border-2 border-[#7800B0] transition-colors"
                                        >
                                            Get More Information
                                        </button>
                                    </div>
                                </div>

                                <div className="px-4 py-3 bg-[#F7EBFF] rounded-b-2xl flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-sm text-[#7800B0] border border-[#7800B0]  p-2 rounded-full mx-auto">
                                        <FaPhone className=" h-4 w-4" />
                                        <a href={`tel:${publicTelPhone}`} onClick={(e) => e.stopPropagation()} className="font-medium hover:underline">Click here to call a representative</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex gap-2 mt-10 w-full justify-center">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button key={page} onClick={() => { setCurrentPage(page); onPageChange?.(page); }} className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page ? "bg-[#7800B0] text-white" : "hover:bg-[#7800B0]/10"}`}>
                        {String(page).padStart(2, "0")}
                    </button>
                ))}
            </div>

            {showPopup && selectedListing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="fixed inset-0 bg-black/50" onClick={closeModal} />
                    <div
                        ref={modalRef}
                        tabIndex={-1}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={`lease-modal-title-${selectedListing.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="lease-modal relative bg-white rounded-lg shadow-lg max-w-5xl w-full max-h-[90vh] overflow-auto p-4 sm:p-6 mx-2 sm:mx-4 transform transition-all duration-200"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex flex-col">
                                <h3 id={`lease-modal-title-${selectedListing.id}`} className="text-lg sm:text-xl font-semibold text-gray-900">{selectedListing.year ? `${selectedListing.year} ` : ''}{selectedListing.make} {selectedListing.model}{selectedListing.trim ? ` - ${selectedListing.trim}` : ''}</h3>

                            </div>
                            <div className="flex items-center gap-3">

                                <button onClick={closeModal} aria-label="Close" className="text-gray-600 hover:text-gray-900 text-2xl">&times;</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start sm:items-center">
                            <div>
                                <div
                                    className="w-full h-64 sm:h-96 bg-gray-50 relative rounded-lg overflow-hidden border border-gray-100 shadow-sm"
                                    onTouchStart={handleTouchStart}
                                    onTouchMove={handleTouchMove}
                                    onTouchEnd={handleTouchEnd}
                                >
                                    <Image src={galleryImages[modalImageIndex] ?? resolveImage(selectedListing)} alt={`${selectedListing.make} ${selectedListing.model}`} fill className="object-contain" />

                                    {galleryImages && galleryImages.length > 1 && (
                                        <>
                                            <button aria-label="Previous" onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full text-[#7800B0] shadow-md hover:bg-white">
                                                ‹
                                            </button>
                                            <button aria-label="Next" onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full text-[#7800B0] shadow-md hover:bg-white">
                                                ›
                                            </button>
                                        </>
                                    )}
                                </div>

                                {galleryImages && galleryImages.length > 1 && (
                                    <div className="mt-2 flex gap-2 overflow-x-auto">
                                        {galleryImages.map((g: string, idx: number) => (
                                            <button key={String(g) + idx} onClick={() => setModalImageIndex(idx)} className={`lease-modal-thumb rounded-md overflow-hidden border ${modalImageIndex === idx ? 'ring-2 ring-[#7800B0]' : 'border-gray-200'}`}>
                                                <img src={g} alt={`thumb-${idx}`} className="w-20 h-12 object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="text-2xl font-extrabold text-[#7800B0] flex items-baseline gap-2">
                                            <span>{selectedListing.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(selectedListing.monthlyPayment))) : (selectedListing.price ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.price)) : '')}</span>
                                            <span className="text-sm font-medium text-gray-800">/month</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-3 text-sm text-gray-700">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <div className="text-gray-600">Make</div>
                                            <div className="font-semibold text-black">{selectedListing.make ?? '-'}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600">Model</div>
                                            <div className="font-semibold text-black">{selectedListing.model ?? '-'}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600">Year</div>
                                            <div className="font-semibold text-black">{selectedListing.year ?? '-'}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-600">Trim</div>
                                            <div className="font-semibold text-black">{selectedListing.trim ?? '-'}</div>
                                        </div>
                                    </div>

                                    <div className="mt-3">
                                        <div className="text-gray-600">Description</div>
                                        <div className="font-semibold text-black whitespace-pre-wrap">{selectedListing.description ?? '-'}</div>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:text-md text-gray-700">
                                    <div>
                                        <div className="text-gray-600">Due at signing</div>
                                        <div className="font-semibold text-black">{selectedListing.dueAtSigning ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.dueAtSigning)) : '-'}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-600">Lease term</div>
                                        <div className="font-semibold text-black">{selectedListing.leaseTermMonths ?? '-'} months</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-600">Mileage/year</div>
                                        <div className="font-semibold text-black">{selectedListing.mileagePerYear ?? '-'}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-600">Availability</div>
                                        <div className="font-semibold text-black">{selectedAvailability}</div>
                                    </div>
                                </div>

                                <div className="mt-4">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showLeadForm && selectedListing && (
                <LeadForm listingId={String(selectedListing.id)} dealerId={(selectedListing as any).dealer?.id || (selectedListing as any).dealerId} brokerId={(selectedListing as any).broker?.id || (selectedListing as any).brokerId} onClose={() => setShowLeadForm(false)} />
            )}
        </div>
    );
}
