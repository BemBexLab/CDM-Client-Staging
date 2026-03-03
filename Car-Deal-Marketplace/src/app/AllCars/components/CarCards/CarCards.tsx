"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { FaHeart } from "react-icons/fa";
import { fetchListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "./LeadForm";
import { CarCardGridSkeleton } from "./CarCardSkeleton";

// Types
interface VehicleImage {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

interface CarListing {
  id: string;
  dealerId: string;
  dealer?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
  };
  year: number;
  type?: string;
  make: string;
  model: string;
  engine?: string;
  condition?: string;
  price: number;
  mileage?: number;
  createdAt?: string;
  images?: (string | VehicleImage)[]; // ✅ Support both old (string) and new (object) formats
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
  onFilteredCount?: (count: number) => void
  onPaginationChange?: (data: { currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number }) => void
}

export default function CarCardGrid({ priceRange, mileageRange, makes, yearRange, models, photosOnly, daysOnMarket, engines, bodyTypes, onFilteredCount, onPaginationChange, conditions }: Props) {
  const [carListings, setCarListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [cardsPerRow, setCardsPerRow] = useState(3);
  const CARDS_PER_PAGE = 12; // Fixed at 12 items per page
  const [showPopup, setShowPopup] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [selectedDealerId, setSelectedDealerId] = useState<string>("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);
  const [pendingAddIds, setPendingAddIds] = useState<Set<string>>(new Set());
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();

  // Fetch listings when page changes
  useEffect(() => {
    async function loadListings() {
      try {
        setLoading(true);

        // Determine if any filters are active. If so, we need to fetch all listings
        const hasFilters = (
          (Array.isArray(makes) && makes.length > 0) ||
          (Array.isArray(models) && models.length > 0) ||
          (Array.isArray(conditions) && conditions.length > 0) ||
          (Array.isArray(engines) && engines.length > 0) ||
          (Array.isArray(bodyTypes) && bodyTypes.length > 0) ||
          photosOnly ||
          (yearRange && (yearRange.min != null || yearRange.max != null)) ||
          (mileageRange != null) ||
          (priceRange != null)
        );

        if (!hasFilters) {
          // No filters: fetch only the current page from server
          const response = await fetchListingsPaginated(currentPage, CARDS_PER_PAGE);
          setCarListings(response?.data || []);
          setTotalPages(response?.meta?.totalPages || 1);
          setTotalCount(response?.meta?.total || 0);
          return;
        }

        // Filters active: fetch all pages, apply client-side filters, then paginate locally
        const perPage = 200;
        let page = 1;
        let allListings: CarListing[] = [];
        while (true) {
          const res = await fetchListingsPaginated(page, perPage);
          const data = res?.data || [];
          if (!Array.isArray(data) || data.length === 0) break;
          allListings = allListings.concat(data as CarListing[]);
          const totalPagesRes = res?.meta?.totalPages || 1;
          if (page >= totalPagesRes) break;
          page += 1;
        }

        // Apply the same filter logic used below to the full set
        const applyFilters = (list: CarListing[]) => list.filter((c) => {
          if (priceRange) {
            if (c.price < priceRange[0] || c.price > priceRange[1]) return false;
          }
          if (mileageRange != null) {
            const m = c.mileage ?? 0;
            const [minM, maxM] = mileageRange;
            if (m < minM || m > maxM) return false;
          }
          if (yearRange) {
            if (yearRange.min != null && c.year < yearRange.min) return false;
            if (yearRange.max != null && c.year > yearRange.max) return false;
          }
          if (Array.isArray(makes) && makes.length > 0) {
            if (!c.make) return false;
            if (!makes.includes(c.make)) return false;
          }
          if (Array.isArray(models) && models.length > 0) {
            if (!c.model) return false;
            if (!models.includes(c.model)) return false;
          }
          if (Array.isArray(conditions) && conditions.length > 0) {
            if (!c.condition) return false;
            if (!conditions.includes(c.condition)) return false;
          }
          if (Array.isArray(engines) && engines.length > 0) {
            if (!c.engine) return false;
            if (!engines.includes(c.engine)) return false;
          }
          if (Array.isArray(bodyTypes) && bodyTypes.length > 0) {
            const rawType = (c.type ?? (c as any).overview?.bodyType ?? "");
            if (!rawType) return false;
            const carType = String(rawType).toLowerCase();
            const matches = bodyTypes.some((bt) => carType.includes(String(bt).toLowerCase()));
            if (!matches) return false;
          }
          if (photosOnly) {
            if (!c.images || c.images.length === 0) return false;
          }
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

        const filteredAll = applyFilters(allListings);
        const total = filteredAll.length;
        setTotalCount(total);
        const pages = Math.max(1, Math.ceil(total / CARDS_PER_PAGE));
        setTotalPages(pages);

        // slice for current page
        const start = (currentPage - 1) * CARDS_PER_PAGE;
        const pageSlice = filteredAll.slice(start, start + CARDS_PER_PAGE);
        setCarListings(pageSlice);
      } catch (err: any) {
        setError(err?.message || "Failed to load listings.");
        setCarListings([]);
      } finally {
        setLoading(false);
      }
    }

    loadListings();
  }, [currentPage, priceRange, mileageRange, makes, yearRange, models, conditions, engines, bodyTypes, photosOnly, daysOnMarket]); // Refetch when page or filters change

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

  // Responsive layout
  useEffect(() => {
    const updateLayout = () => {
      const width = window.innerWidth;
      if (width >= 2700) setCardsPerRow(7);
      else if (width >= 2300) setCardsPerRow(6);
      else if (width >= 2100) setCardsPerRow(5);
      else if (width >= 1900) setCardsPerRow(4);
      else if (width >= 1280) setCardsPerRow(3);
      else if (width >= 1024) setCardsPerRow(2);
      else setCardsPerRow(1);
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // Apply filters (price range and max mileage) if provided
  const filteredListings = (carListings || []).filter((c) => {
    if (priceRange) {
      if (c.price < priceRange[0] || c.price > priceRange[1]) return false;
    }
    if (mileageRange != null) {
      // If a listing has no mileage, treat it as 0 so it won't be excluded unintentionally
      const m = c.mileage ?? 0;
      const [minM, maxM] = mileageRange;
      if (m < minM || m > maxM) return false;
    }
    // Year range filter
    if (yearRange) {
      if (yearRange.min != null && c.year < yearRange.min) return false;
      if (yearRange.max != null && c.year > yearRange.max) return false;
    }
    // Make filter
    if (Array.isArray(makes) && makes.length > 0) {
      if (!c.make) return false;
      if (!makes.includes(c.make)) return false;
    }

    // Model filter
    if (Array.isArray(models) && models.length > 0) {
      if (!c.model) return false;
      if (!models.includes(c.model)) return false;
    }

    // Condition filter (e.g., "Used" / "New")
    if (Array.isArray(conditions) && conditions.length > 0) {
      if (!c.condition) return false;
      if (!conditions.includes(c.condition)) return false;
    }

    // Engine filter
    if (Array.isArray(engines) && engines.length > 0) {
      if (!c.engine) return false;
      if (!engines.includes(c.engine)) return false;
    }

    // Body type filter (case-insensitive, support variants like "SUV / Crossover")
    if (Array.isArray(bodyTypes) && bodyTypes.length > 0) {
      const rawType = (c.type ?? (c as any).overview?.bodyType ?? "");
      if (!rawType) return false;
      const carType = String(rawType).toLowerCase();
      const matches = bodyTypes.some((bt) => carType.includes(String(bt).toLowerCase()));
      if (!matches) return false;
    }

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

  // notify parent of filtered count and pagination data when it changes
  useEffect(() => {
    try {
      // If we have server-side totalCount representing the full filtered set, use it. Otherwise fallback to length of filteredListings (client-side page items)
      const hasActiveFilters = (
        (Array.isArray(makes) && makes.length > 0) ||
        (Array.isArray(models) && models.length > 0) ||
        (Array.isArray(conditions) && conditions.length > 0) ||
        (Array.isArray(engines) && engines.length > 0) ||
        (Array.isArray(bodyTypes) && bodyTypes.length > 0) ||
        photosOnly ||
        (yearRange && (yearRange.min != null || yearRange.max != null)) ||
        (mileageRange != null) ||
        (priceRange != null)
      );

      const filteredCountToReport = hasActiveFilters ? totalCount : filteredListings.length;
      onFilteredCount?.(filteredCountToReport);

      const startIndex = filteredCountToReport > 0 ? (currentPage - 1) * CARDS_PER_PAGE + 1 : 0;
      const endIndex = Math.min(currentPage * CARDS_PER_PAGE, filteredCountToReport);

      onPaginationChange?.({
        currentPage,
        itemsPerPage: CARDS_PER_PAGE,
        totalCount: filteredCountToReport,
        startIndex,
        endIndex,
      });
    } catch (e) {
      // ignore callback errors
    }
  }, [filteredListings.length, onFilteredCount, onPaginationChange, currentPage, totalCount, makes, models, conditions, engines, bodyTypes, photosOnly, yearRange, mileageRange, priceRange]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [priceRange, mileageRange, makes, yearRange, models, conditions, engines, bodyTypes, photosOnly, daysOnMarket]);

  if (loading) return <CarCardGridSkeleton count={12} />;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!carListings || !carListings.length)
    return <div className="p-6 text-gray-500">No listings available.</div>;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 [@media(min-width:1900px)]:grid-cols-4 [@media(min-width:2100px)]:grid-cols-5 [@media(min-width:2300px)]:grid-cols-6 [@media(min-width:2700px)]:grid-cols-7 gap-6 place-items-center w-full">
        {filteredListings.map((car) => {
          // ✅ NEW: Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const imageUrl = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/placeholder.svg";

          return (
            <div
              key={car.id}
              className="group cursor-pointer"
              onClick={(e: any) => {
                // Don't navigate when clicking interactive children (buttons/links)
                const el = e.target as HTMLElement;
                if (el && el.closest && el.closest('button, a')) return;
                router.push(`/AllCars/${car.id}`);
              }}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') router.push(`/AllCars/${car.id}`); }}
            >
              <div className="w-[280px] h-[420px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col">
                <div className="relative mt-4 px-2">
                  <Image
                    src={imageUrl}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    width={400}
                    height={150}
                    className="w-full h-[150px] object-cover rounded-lg"
                    priority
                  />
                  {(!user || (profile && (profile.role || '').toString().toUpperCase() === 'BUYER')) && (
                    <button
                      type="button"
                      className={`absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 group/heart ${togglingFavorite === car.id ? 'cursor-wait' : 'cursor-pointer'}`}
                      aria-label="Toggle favorite"
                      onClick={async (e) => {
                        e.stopPropagation();

                        const listingId = car.id;

                        // Prevent multiple clicks on the same listing
                        if (togglingFavorite === listingId) return;

                        // Start toggling immediately so the UI responds right away
                        setTogglingFavorite(listingId);

                        // Compute current state and apply optimistic update immediately
                        const isFav = favoriteIds.has(listingId);
                        setFavoriteIds((prev) => {
                          const copy = new Set(prev);
                          if (isFav) copy.delete(listingId);
                          else copy.add(listingId);
                          return copy;
                        });
                        // If we're adding a favorite, mark it in pendingAddIds so the UI shows red instantly
                        if (!isFav) {
                          setPendingAddIds((prev) => {
                            const copy = new Set(prev);
                            copy.add(listingId);
                            return copy;
                          });
                        }

                        try {
                          // Check auth after updating UI. If not authenticated, rollback and redirect.
                          const { data } = await supabase.auth.getSession();
                          const token = data.session?.access_token;
                          if (!token) {
                            // rollback optimistic change
                            setFavoriteIds((prev) => {
                              const copy = new Set(prev);
                              if (isFav) copy.add(listingId);
                              else copy.delete(listingId);
                              return copy;
                            });
                            router.push('/Auth/login');
                            return;
                          }

                          // Perform API call
                          if (isFav) {
                            console.log('Removing favorite, payload=', { listingId });
                            await removeFavoriteByListing(listingId);
                            // notify header / other components
                            try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'removed', listingId } })); } catch (e) { }
                          } else {
                            console.log('Creating favorite, payload=', { listingId });
                            await createFavorite(listingId);
                            // On success, clear pendingAdd flag for this id
                            setPendingAddIds((prev) => {
                              const copy = new Set(prev);
                              copy.delete(listingId);
                              return copy;
                            });
                            // notify header / other components
                            try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'added', listing: car } })); } catch (e) { }
                            // trigger notifications refresh so header shows any new notifications immediately
                            try { window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })); } catch (e) { }
                            // retry refresh a couple times in case backend creates notifications slightly after response
                            try {
                              setTimeout(() => window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })), 700);
                              setTimeout(() => window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'refresh' } })), 2000);
                            } catch (e) { }
                          }
                        } catch (err: any) {
                          console.error('Favorite action failed:', err);
                          // Rollback on error - revert to previous state
                          setFavoriteIds((prev) => {
                            const copy = new Set(prev);
                            if (isFav) copy.add(listingId);
                            else copy.delete(listingId);
                            return copy;
                          });
                          // Also clear pendingAdd flag if present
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
                  <h3 className="font-bold text-gray-900 mb-2 text-base">
                    {car.year} {car.make} {car.model}
                  </h3>
                  <div className="mb-3 flex flex-col gap-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[15px] text-black font-medium leading-tight">
                        {new Intl.NumberFormat('en-US').format(car.mileage ?? 0)} mi
                      </span>
                      <span className="text-[24px] font-bold text-[#7800B0] leading-tight">
                        {'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}
                      </span>
                    </div>
                    <span className="text-[15px] text-black font-normal">
                      {car.engine ?? ""}
                    </span>
                    {/* Dealer info (if available) */}
                    {((car as any).dealer?.name || (car as any).dealer?.phone) && (
                      <div className="mt-2 text-sm text-gray-600">
                        {(car as any).dealer?.name && (
                          <div className="font-medium text-gray-800">{(car as any).dealer?.name}</div>
                        )}
                        {(car as any).dealer?.phone && (
                          <a
                            href={`tel:${(car as any).dealer?.phone}`}
                            className="text-sm text-[#7800B0] hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {(car as any).dealer?.phone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedListingId(car.id);
                      setSelectedDealerId(car.dealerId);
                      setShowPopup(true);
                    }}
                    className="w-full bg-[#7800B0] text-white py-2 px-4 rounded-full text-sm font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors my-5"
                  >
                    Request info
                  </button>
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
          onClose={() => setShowPopup(false)}
        />
      )}

      {/* Pagination */}
      <div className="flex gap-2 mt-10">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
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
