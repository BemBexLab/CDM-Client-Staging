"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { FaHeart, FaPhone, FaCheckCircle, FaMapMarkerAlt, FaEnvelope } from "react-icons/fa";
import { FiMoreHorizontal } from "react-icons/fi";
import { fetchLeaseListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing, fetchDealerPublicProfile, fetchBrokerPublicProfile } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "@/app/AllCars/components/CarCards/LeadForm";
import { CarCardGridSkeleton } from "@/app/AllCars/components/CarCards/CarCardSkeleton";
import { IoMdInformationCircleOutline } from "react-icons/io";

// Listing location fields come from the backend (no client-side reverse geocoding)

// Types
interface VehicleImage {
    id: string;
    imageUrl: string;
    sortOrder: number;
}

interface CarListing {
    id: string;
    dealerId: string;
    brokerId?: string | null;
    dealer?: {
        id?: string;
        name?: string;
        email?: string;
        phone?: string;
        // backend may return fake phone as `fakePhone` or `fake_phone`
        fakePhone?: string;
        fake_phone?: string;
    };
    year: number;
    type?: string;
    make: string;
    model: string;
    trim?: string;
    engine?: string;
    condition?: string;
    price?: number;
    mileage?: number;
    mileagePerYear?: number;
    monthlyPayment?: number;
    createdAt?: string;
    images?: (string | VehicleImage)[]; // ✅ Support both old (string) and new (object) formats
    photos?: (string | VehicleImage)[];
    latitude?: number;
    longitude?: number;
    locationCity?: string | null;
    locationState?: string | null;
    locationCountry?: string | null;
}

type Props = {
    priceRange?: [number, number]
    mileageRange?: [number, number] | null
    makes?: string[]
    yearRange?: { min: number | null; max: number | null }
    models?: string[]
    conditions?: string[]
    photosOnly?: boolean
    daysOnMarket?: [number, number]
    engines?: string[]
    bodyTypes?: string[]
    sortBy?: string
    onFilteredCount?: (count: number) => void
    onPaginationChange?: (data: { currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number }) => void
    location?: { latitude: number; longitude: number; radiusMiles: number } | null
    currentPage?: number
    onPageChange?: (page: number) => void
}

export default function CarCardGridLease({ priceRange, mileageRange, makes, yearRange, models, photosOnly, daysOnMarket, engines, bodyTypes, sortBy, onFilteredCount, onPaginationChange, conditions, location, currentPage: initialPage = 1, onPageChange }: Props) {
    const [carListings, setCarListings] = useState<CarListing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const CARDS_PER_PAGE = 12; // Fixed at 12 items per page
    const CARD_MIN_WIDTH = 260; // px - adjust this to change min card width in the responsive grid
    const [showPopup, setShowPopup] = useState(false);
    const [selectedListingId, setSelectedListingId] = useState<string>("");
    const [selectedDealerId, setSelectedDealerId] = useState<string>("");
    const [selectedSellerEmail, setSelectedSellerEmail] = useState<string | null>(null);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);
    const [pendingAddIds, setPendingAddIds] = useState<Set<string>>(new Set());
    const [dealerProfiles, setDealerProfiles] = useState<Record<string, any>>({});
    const [brokerProfiles, setBrokerProfiles] = useState<Record<string, any>>({});
    const router = useRouter();
    const { user, profile, loading: authLoading } = useAuth();
    const [showEstModal, setShowEstModal] = useState(false);
    const [modalCar, setModalCar] = useState<CarListing | null>(null);
    const [closingEstModal, setClosingEstModal] = useState(false);
    const closeTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
        };
    }, []);

    const closeEstModal = () => {
        if (closingEstModal) return;
        setClosingEstModal(true);
        if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = window.setTimeout(() => {
            setShowEstModal(false);
            setClosingEstModal(false);
            setModalCar(null);
            closeTimeoutRef.current = null;
        }, 300);
    };

    // Sync internal currentPage state with prop
    useEffect(() => {
        setCurrentPage(initialPage);
    }, [initialPage]);

    // Truncate title to a maximum of 28 characters (including ellipsis)
    const truncateTitle = (c: CarListing) => {
        const title = `${c.year} ${c.make} ${c.model}`;
        const MAX = 28;
        if (!title) return "";
        if (title.length <= MAX) return title;
        return title.slice(0, MAX - 3) + "...";
    };

    // Format location from listing fields (prefer DB fields: locationCity/state/country)
    const formatLocation = (c: CarListing) => {
        const parts: string[] = [];
        if (c.locationCity) parts.push(c.locationCity);
        if (c.locationState) parts.push(c.locationState);
        if (c.locationCountry) parts.push(c.locationCountry);
        if (parts.length) return parts.join(', ');
        if (c.latitude !== undefined && c.longitude !== undefined) return `${c.latitude.toFixed(3)}, ${c.longitude.toFixed(3)}`;
        return 'Unknown location';
    };

    // Reusable estimator (align with FinanceCalculator defaults)
    const estimateMonthlyPayment = (
        price: number,
        termMonths = 72,
        aprPercent = 5.5,
        downPayment = 2350,
        taxAmount = 0
    ) => {
        const totalFinanced = Math.max(0, (price || 0) + Number(taxAmount || 0) - Number(downPayment || 0));
        const apr = (Number(aprPercent) || 0) / 100;
        const monthlyRate = apr / 12;
        if (termMonths <= 0 || totalFinanced <= 0) return 0;
        if (monthlyRate === 0) return totalFinanced / termMonths;
        return (
            totalFinanced * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
            (Math.pow(1 + monthlyRate, termMonths) - 1)
        );
    };

    // Fetch listings when filters change
    useEffect(() => {
        async function loadListings() {
            try {
                setLoading(true);

                // Build filters object
                const filtersObj: any = {};
                if (Array.isArray(makes) && makes.length > 0) filtersObj.makes = makes;
                if (Array.isArray(models) && models.length > 0) filtersObj.models = models;
                if (Array.isArray(conditions) && conditions.length > 0) filtersObj.conditions = conditions;
                if (Array.isArray(engines) && engines.length > 0) filtersObj.engines = engines;
                if (Array.isArray(bodyTypes) && bodyTypes.length > 0) filtersObj.bodyTypes = bodyTypes;
                if (priceRange) {
                    filtersObj.minPrice = priceRange[0];
                    filtersObj.maxPrice = priceRange[1];
                }
                if (mileageRange != null) {
                    filtersObj.minMileage = mileageRange[0];
                    filtersObj.maxMileage = mileageRange[1];
                }
                if (yearRange && (yearRange.min != null || yearRange.max != null)) {
                    if (yearRange.min != null) filtersObj.minYear = yearRange.min;
                    if (yearRange.max != null) filtersObj.maxYear = yearRange.max;
                }

                // For leases, monthlyPayment filters could be passed via priceRange equivalents
                if (priceRange) {
                    // map priceRange to monthlyPayment filters heuristically
                    filtersObj.minMonthlyPayment = priceRange[0];
                    filtersObj.maxMonthlyPayment = priceRange[1];
                }

                // Always fetch from server with filters
                const finalFilters = { ...filtersObj } as any;

                console.debug('[CarCardGridLease] fetching listings', { currentPage, filters: finalFilters, sortBy });

                const response = await fetchLeaseListingsPaginated(currentPage, CARDS_PER_PAGE, Object.keys(finalFilters).length > 0 ? finalFilters : undefined);
                const allListings = response?.data || [];
                const totalCountFromServer = response?.meta?.total || 0;

                setCarListings(allListings);
                setTotalPages(response?.meta?.totalPages || 1);
                setTotalCount(totalCountFromServer);

            } catch (err: any) {
                console.error('[CarCardGridLease] error loading listings:', err);
                setError(err?.message || "Failed to load listings.");
                setCarListings([]);
            } finally {
                setLoading(false);
            }
        }

        loadListings();
    }, [currentPage, priceRange, mileageRange, makes, yearRange, models, conditions, engines, bodyTypes, photosOnly, daysOnMarket, location, sortBy]); // Refetch when filters change

    // Load favorites on mount
    useEffect(() => {
        (async () => {
            try {
                const { data } = await supabase.auth.getSession();
                const token = data.session?.access_token;
                if (!token) return;
                const favs = await fetchMyFavorites();
                const ids = new Set<string>(favs.map((f: any) => String(f.listingId)));
                setFavoriteIds(ids);
            } catch (err) {
                // ignore if not authenticated
            }
        })();
    }, []);

    // Fetch public dealer profiles for listings (cache by dealerId)
    useEffect(() => {
        if (!carListings || carListings.length === 0) return;
        let cancelled = false;

        const uniqueIds = Array.from(new Set(carListings.map((c) => c.dealerId).filter(Boolean)));
        const idsToFetch = uniqueIds.filter((id) => !dealerProfiles[id]);
        if (idsToFetch.length === 0) return;

        (async () => {
            for (const id of idsToFetch) {
                if (cancelled) break;
                try {
                    const profile = await fetchDealerPublicProfile(id);
                    if (cancelled) break;
                    setDealerProfiles((prev) => ({ ...prev, [id]: profile }));
                } catch (err) {
                    // ignore individual fetch errors
                    console.warn('Failed to fetch dealer profile', id, err);
                }
            }
        })();

        return () => { cancelled = true; };
    }, [carListings, dealerProfiles]);

    // Fetch public broker profiles for broker-owned lease listings (cache by brokerId)
    useEffect(() => {
        if (!carListings || carListings.length === 0) return;
        let cancelled = false;

        const uniqueBrokerIds = Array.from(new Set(carListings.map((c) => c.brokerId).filter((id): id is string => Boolean(id))));
        const brokerIdsToFetch = uniqueBrokerIds.filter((id) => !brokerProfiles[id]);
        if (brokerIdsToFetch.length === 0) return;

        (async () => {
            for (const id of brokerIdsToFetch) {
                if (cancelled) break;
                try {
                    const profile = await fetchBrokerPublicProfile(id);
                    if (cancelled) break;
                    setBrokerProfiles((prev) => ({ ...prev, [id]: profile }));
                } catch (err) {
                    console.warn('Failed to fetch broker profile', id, err);
                }
            }
        })();

        return () => { cancelled = true; };
    }, [carListings, brokerProfiles]);

    // Responsive layout is handled by the grid (auto-fit / minmax)

    // Apply only client-side-only filters (those not yet supported by backend)
    let filteredListings = (carListings || []).filter((c) => {
        // Photos only filter
        if (photosOnly) {
            if (!c.images || c.images.length === 0) return false;
        }

        // Days on market filter: compute days between createdAt and now
        if (Array.isArray(daysOnMarket) && daysOnMarket.length === 2) {
            const minDays = daysOnMarket[0];
            const maxDays = daysOnMarket[1];
            if (!c.createdAt) return false;
            const created = new Date(c.createdAt);
            if (isNaN(created.getTime())) return false;
            const now = new Date();
            const diffMs = now.getTime() - created.getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            if (diffDays < minDays || diffDays > maxDays) return false;
        }
        return true;
    });

    // Only apply the default multi-field heuristic when no explicit sort is selected
    if (!sortBy || sortBy === 'Best match') {
        filteredListings = filteredListings.sort((a, b) => {
            // Sort by: Latest year (descending), then lowest mileage (ascending), then lowest price (ascending)

            // First: Compare year (descending - latest first)
            if (a.year !== b.year) {
                return b.year - a.year;
            }

            // Second: Compare mileage (ascending - lower mileage first)
            const aMileage = a.mileage ?? Infinity;
            const bMileage = b.mileage ?? Infinity;
            if (aMileage !== bMileage) {
                return aMileage - bMileage;
            }

            // Third: Compare price (ascending - lower price first)
            return (a.price || 0) - (b.price || 0);
        });
    }

    // notify parent of filtered count and pagination data when it changes
    useEffect(() => {
        try {
            // Use totalCount from server-side filtering
            onFilteredCount?.(totalCount);

            const startIndex = totalCount > 0 ? (currentPage - 1) * CARDS_PER_PAGE + 1 : 0;
            const endIndex = Math.min(currentPage * CARDS_PER_PAGE, totalCount);

            onPaginationChange?.({
                currentPage,
                itemsPerPage: CARDS_PER_PAGE,
                totalCount,
                startIndex,
                endIndex,
            });
        } catch (e) {
            // ignore callback errors
        }
    }, [totalCount, onFilteredCount, onPaginationChange, currentPage]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [priceRange, mileageRange, makes, yearRange, models, conditions, engines, bodyTypes, photosOnly, daysOnMarket]);

    if (loading) return <CarCardGridSkeleton count={12} />;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!carListings || !carListings.length)
        return <div className="p-6 text-gray-500">No listings available.</div>;

    return (
        <div className="w-full flex flex-col items-start">
            <style>{`
        .car-card-image { aspect-ratio: 16/10; width: 100%; }
        @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
        .car-grid { grid-template-columns: repeat(auto-fit, minmax(${CARD_MIN_WIDTH}px, 1fr)); }
        /* Force fixed column counts at larger breakpoints so single items don't expand */
        @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
        /* At xl (1280px) use 3 columns; at 2xl (1536px) use 4 columns */
        @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(3, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
        @media (min-width: 1550px) { .car-grid { grid-template-columns: repeat(4, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }

        /* Estimate modal bottom-sheet animation for small screens (flush to edges) */
        @media (max-width: 640px) {
          .estimate-modal {
            border-top-left-radius: 1rem;
            border-top-right-radius: 1rem;
            border-bottom-left-radius: 0;
            border-bottom-right-radius: 0;
            width: 100vw;
            max-width: 100vw;
            margin: 0;
            transform: translateY(100%);
            animation: cd-slide-up 300ms ease-out forwards;
            padding-bottom: calc(1.5rem + env(safe-area-inset-bottom)); /* ensure safe area for home indicator */
          }
          .estimate-modal.closing { animation: cd-slide-down 300ms ease-in forwards; }
          .overlay-fade-out { animation: cd-fade-out 240ms ease-out forwards; }
        }

        @keyframes cd-slide-up {
          from { transform: translateY(100%); }
          to   { transform: translateY(0); }
        }
        @keyframes cd-slide-down {
          from { transform: translateY(0); }
          to   { transform: translateY(100%); }
        }
        @keyframes cd-fade-out {
          from { background-color: rgba(0,0,0,0.5); }
          to   { background-color: rgba(0,0,0,0); }
        }
      `}</style>
            {/* Card Grid: fluid responsive columns with max columns on larger screens */}
            <div className="grid gap-6 w-full items-stretch car-grid">
                {filteredListings.map((car) => {
                    // ✅ NEW: Extract imageUrl supporting both `images` and `photos` fields
                    const rawFirst = (car.images && car.images.length > 0)
                        ? car.images[0]
                        : (car.photos && car.photos.length > 0)
                            ? car.photos[0]
                            : null;

                    const resolveImageUrl = (img: any) => {
                        if (!img) return null;
                        if (typeof img === 'string') return img;
                        return img.imageUrl || img.image_url || img.url || img.src || null;
                    };

                    const imageUrl = resolveImageUrl(rawFirst) || "/AllCars/carskeletonimage.webp";

                    const estMonthly = Math.round(estimateMonthlyPayment(car.price ?? 0));
                    const formattedEstMonthly = estMonthly.toLocaleString();
                    // Prefer dealer's configured fake phone (from profile) for display.
                    // Fall back to a global fake number if none provided. Use the
                    // fake phone for the `tel:` link when available, otherwise the
                    // real dealer phone (if present), otherwise the global fake.
                    const FAKE_DEALER_DISPLAY = '(833) 726-1126';
                    const FAKE_DEALER_TEL = '8337261126';
                    const dealer = (car as any).dealer || {};
                    const profileFromMap = dealerProfiles[car.dealerId] || {};
                    const brokerProfileFromMap = car.brokerId ? brokerProfiles[car.brokerId] || {} : {};
                    const contactProfile = car.brokerId ? brokerProfileFromMap : profileFromMap;
                    const dealerFakeDisplay = dealer.fakePhone || dealer.fake_phone || contactProfile.fakePhone || contactProfile.fake_phone || profileFromMap.fakePhone || profileFromMap.fake_phone || null;
                    // Normalize tel (digits only) when coming from a formatted display
                    const normalizeTel = (s: string | undefined | null) => s ? String(s).replace(/[^0-9+]/g, '') : '';
                    const telFromFake = dealerFakeDisplay ? normalizeTel(dealerFakeDisplay) : '';
                    const telFromReal = dealer.phone ? normalizeTel(dealer.phone) : (contactProfile.phone ? normalizeTel(contactProfile.phone) : (profileFromMap.phone ? normalizeTel(profileFromMap.phone) : ''));
                    const telNumber = telFromFake || telFromReal || FAKE_DEALER_TEL;
                    const displayPhone = dealerFakeDisplay || FAKE_DEALER_DISPLAY;
                    const dealerEmail = dealer.email || profileFromMap.email || 'Not provided';
                    return (
                        <div
                            key={car.id}
                            className="group cursor-pointer w-full"
                            onClick={(e: any) => {
                                const el = e.target as HTMLElement;
                                if (el && el.closest && el.closest('button, a')) return;
                                router.push(`/LeaseDeals/${car.id}`);
                            }}
                            role="link"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === 'Enter') router.push(`/LeaseDeals/${car.id}`); }}
                        >
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col h-full">
                                <div className="relative mt-0 px-2 w-full car-card-image">
                                    <Image
                                        src={imageUrl}
                                        alt={`${car.year} ${car.make} ${car.model}`}
                                        fill
                                        className="object-cover "
                                        sizes="(min-width:1280px) 33vw, (min-width:1024px) 50vw, 100vw"
                                        priority
                                    />
                                    {/* <div className="absolute left-3 top-3 bg-white/90 text-xs text-gray-600 px-3 py-1 rounded-full flex items-center gap-1">
                                        <FaMapMarkerAlt className="text-gray-500 h-4 w-4" /> {formatLocation(car)}
                                    </div> */}
                                    {(!user || (profile && (profile.role || "").toString().toUpperCase() === "BUYER")) && (
                                        <button
                                            type="button"
                                            className={`absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 group/heart ${togglingFavorite === car.id ? 'cursor-wait' : 'cursor-pointer'}`}
                                            aria-label="Toggle favorite"
                                            onClick={async (e) => {
                                                e.stopPropagation();

                                                const listingId = car.id;

                                                if (togglingFavorite === listingId) return;
                                                setTogglingFavorite(listingId);

                                                const isFav = favoriteIds.has(listingId);
                                                setFavoriteIds((prev) => {
                                                    const copy = new Set(prev);
                                                    if (isFav) copy.delete(listingId);
                                                    else copy.add(listingId);
                                                    return copy;
                                                });
                                                if (!isFav) {
                                                    setPendingAddIds((prev) => {
                                                        const copy = new Set(prev);
                                                        copy.add(listingId);
                                                        return copy;
                                                    });
                                                }

                                                try {
                                                    const { data } = await supabase.auth.getSession();
                                                    const token = data.session?.access_token;
                                                    if (!token) {
                                                        setFavoriteIds((prev) => {
                                                            const copy = new Set(prev);
                                                            if (isFav) copy.add(listingId);
                                                            else copy.delete(listingId);
                                                            return copy;
                                                        });
                                                        router.push('/Auth/login');
                                                        return;
                                                    }

                                                    if (isFav) {
                                                        await removeFavoriteByListing(listingId);
                                                        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'removed', listingId } })); } catch (e) { }
                                                    } else {
                                                        await createFavorite(listingId);
                                                        setPendingAddIds((prev) => {
                                                            const copy = new Set(prev);
                                                            copy.delete(listingId);
                                                            return copy;
                                                        });
                                                        try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'added', listing: car } })); } catch (e) { }
                                                        try { window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })); } catch (e) { }
                                                        try {
                                                            setTimeout(() => window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })), 700);
                                                            setTimeout(() => window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })), 2000);
                                                        } catch (e) { }
                                                    }
                                                } catch (err: any) {
                                                    setFavoriteIds((prev) => {
                                                        const copy = new Set(prev);
                                                        if (isFav) copy.add(listingId);
                                                        else copy.delete(listingId);
                                                        return copy;
                                                    });
                                                    setPendingAddIds((prev) => {
                                                        const copy = new Set(prev);
                                                        copy.delete(listingId);
                                                        return copy;
                                                    });
                                                } finally {
                                                    setTogglingFavorite(null);
                                                }
                                            }}
                                        >
                                            <FaHeart
                                                className={`h-5 w-5 transition-all duration-200 ${(
                                                    favoriteIds.has(car.id) || pendingAddIds.has(car.id)
                                                ) ? 'text-red-500 drop-shadow-sm' : 'text-gray-400 group-hover/heart:text-red-300'}`}
                                            />
                                        </button>
                                    )}
                                </div>
                                <div className="p-4 flex flex-col grow justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-900 mb-2 text-base">
                                            {truncateTitle(car)}
                                        </h3>

                                        <div className="flex items-start justify-between">
                                            <div className="text-sm text-gray-700 mt-0.5">
                                                {car.trim && <div className="text-md text-gray-800 mb-1">{car.trim.length > 24 ? car.trim.slice(0, 22) + '...' : car.trim}</div>}
                                                <div className="font-bold">{new Intl.NumberFormat('en-US').format(car.mileagePerYear ?? car.mileage ?? 0)} mi/yr</div>
                                                {/* <div className="text-xs text-gray-500 mt-1">{car.engine ?? "190 hp 1.5L 14"}</div> */}
                                            </div>

                                            <div className="text-right">
                                                <div className="text-xl font-bold text-[#7800B0]">{car.price ? ('$' + new Intl.NumberFormat('en-US').format(car.price)) : (car.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(car.monthlyPayment))) : '')}</div>
                                                {/* {car.monthlyPayment && (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); setClosingEstModal(false); setModalCar(car); setShowEstModal(true); }}
                                                        className="text-xs text-gray-500 flex items-center hover:text-[#7800B0] hover:underline cursor-pointer"
                                                        aria-label="View estimate details"
                                                    >
                                                        <IoMdInformationCircleOutline size={13} className="mr-1" />Est. ${formattedEstMonthly}/mo
                                                    </button>
                                                )} */}
                                            </div>
                                        </div>

                                    </div>

                                    <div className="mt-4 flex w-full">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedListingId(car.id);
                                                setSelectedDealerId(car.dealerId);
                                                const brokerProfile = car.brokerId ? brokerProfiles[car.brokerId] : null;
                                                setSelectedSellerEmail(brokerProfile?.leadEmail || brokerProfile?.lead_email || null);
                                                setShowPopup(true);
                                            }}
                                            className="w-full bg-[#7800B0] text-white py-2 px-2 rounded-full text-xs font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
                                        >
                                            Check Availability
                                        </button>

                                    </div>
                                </div>

                                <div className="px-4 py-3 bg-[#F7EBFF] rounded-b-2xl flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-sm text-gray-700">
                                        <FaPhone className="text-gray-500 h-4 w-4" />
                                        {displayPhone && displayPhone !== 'Not provided' ? (
                                            <a
                                                href={`tel:${displayPhone}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="font-medium text-gray-800 hover:underline"
                                            >
                                                {displayPhone}
                                            </a>
                                        ) : (
                                            <span className="font-medium text-gray-800">{displayPhone}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Popup Form */}
            {showPopup && (
                <LeadForm
                    listingId={selectedListingId}
                    dealerId={selectedDealerId}
                    sellerEmail={selectedSellerEmail}
                    onClose={() => setShowPopup(false)}
                />
            )}

            {/* Estimate details modal */}
            {showEstModal && modalCar && (
                <div
                    className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 ${closingEstModal ? 'overlay-fade-out' : ''}`}
                    onClick={() => closeEstModal()}
                >
                    <div className={`bg-white rounded-t-xl sm:rounded-xl w-full sm:max-w-lg p-6 space-y-6 mx-0 sm:mx-auto estimate-modal ${closingEstModal ? 'closing' : ''}`} onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between">
                            <h3 className="text-lg font-semibold text-gray-900">Estimated monthly payment</h3>
                            <button onClick={closeEstModal} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
                        </div>

                        <div className="text-center">
                            <div className="text-3xl md:text-4xl font-bold text-black">Est. ${new Intl.NumberFormat('en-US').format(Math.round(estimateMonthlyPayment(modalCar.price ?? 0)))}/mo*</div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm">
                            <div className="text-center">
                                <div className="font-semibold text-black">${Math.max(0, Math.min(2350, modalCar.price ?? 0)).toLocaleString()}</div>
                                <div className="text-gray-600">Down payment</div>
                            </div>

                            <div className="text-center">
                                <div className="font-semibold text-black">72</div>
                                <div className="text-gray-600">Months</div>
                            </div>

                            <div className="text-center">
                                <div className="font-semibold text-black">Excellent (750-850)</div>
                                <div className="text-gray-600">Credit score</div>
                            </div>

                            <div className="text-center">
                                <div className="font-semibold text-black">${new Intl.NumberFormat('en-US').format(modalCar.price ?? 0)}</div>
                                <div className="text-gray-600">Vehicle price</div>
                            </div>

                            <div className="text-center">
                                <div className="font-semibold text-black">{(5.5).toFixed(1)}%</div>
                                <div className="text-gray-600">Est. APR</div>
                            </div>
                        </div>

                        <p className="text-xs text-gray-600">*Estimated payments are provided by cardealmarketplace.com for informational purposes only.</p>
                    </div>
                </div>
            )}

            {/* Pagination */}
            <div className="flex gap-2 mt-10 w-full justify-center">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                        key={page}
                        onClick={() => {
                            setCurrentPage(page);
                            onPageChange?.(page);
                        }}
                        className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page ? "bg-[#7800B0] text-white" : "hover:bg-[#7800B0]/10"
                            }`}
                    >
                        {String(page).padStart(2, "0")}
                    </button>
                ))}
            </div>
        </div>
    );
}
