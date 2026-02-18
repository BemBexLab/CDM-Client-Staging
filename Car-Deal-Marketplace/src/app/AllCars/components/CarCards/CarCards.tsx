"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { FaHeart } from "react-icons/fa";
import { fetchAllListings, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "./LeadForm";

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
}

export default function CarCardGrid({ priceRange, mileageRange, makes, yearRange, models, photosOnly, daysOnMarket, engines, bodyTypes, onFilteredCount, conditions }: Props) {
  const [carListings, setCarListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [cardsPerRow, setCardsPerRow] = useState(3);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [selectedDealerId, setSelectedDealerId] = useState<string>("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();

  // Fetch listings on mount
  useEffect(() => {
    async function loadListings() {
      try {
        setLoading(true);
        const listings = await fetchAllListings();
        setCarListings(listings);
      } catch (err: any) {
        setError(err?.message || "Failed to load listings.");
      } finally {
        setLoading(false);
      }
    }

    loadListings();
    // load favorites if logged in
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) return;
        const favs = await fetchMyFavorites();
        const ids = new Set(favs.map((f: any) => f.listingId));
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
  const filteredListings = carListings.filter((c) => {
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

  // notify parent of filtered count when it changes
  useEffect(() => {
    try {
      onFilteredCount?.(filteredListings.length);
    } catch (e) {
      // ignore callback errors
    }
  }, [filteredListings.length, onFilteredCount]);

  const CARDS_PER_PAGE = cardsPerRow * 4;
  const totalPages = Math.ceil(filteredListings.length / CARDS_PER_PAGE);

  const paginatedCars = filteredListings.slice(
    (currentPage - 1) * CARDS_PER_PAGE,
    currentPage * CARDS_PER_PAGE
  );

  // Keep current page in range when filters change
  useEffect(() => {
    if (totalPages === 0) {
      setCurrentPage(1);
      return;
    }
    if (currentPage > totalPages) setCurrentPage(1);
  }, [totalPages, currentPage]);

  if (loading) return <div className="p-6 text-center">Loading listings...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!carListings.length)
    return <div className="p-6 text-gray-500">No listings available.</div>;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 [@media(min-width:1900px)]:grid-cols-4 [@media(min-width:2100px)]:grid-cols-5 [@media(min-width:2300px)]:grid-cols-6 [@media(min-width:2700px)]:grid-cols-7 gap-6 place-items-center w-full">
        {paginatedCars.map((car) => {
          // ✅ NEW: Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const imageUrl = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/placeholder.svg";

          return (
            <Link
              key={car.id}
              href={`/AllCars/${car.id}`}
              className="block group"
              prefetch={false}
            >
              <div className="w-[280px] h-auto  bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col">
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
                      onClick={async (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        try {
                          const listingId = car.id;
                          console.log('Favorite toggle clicked for listingId=', listingId);

                          const { data } = await supabase.auth.getSession();
                          const token = data.session?.access_token;
                          if (!token) {
                            router.push('/Auth/login');
                            return;
                          }

                          const isFav = favoriteIds.has(listingId);
                          if (isFav) {
                            console.log('Removing favorite, payload=', { listingId });
                            await removeFavoriteByListing(listingId);
                            const copy = new Set(favoriteIds);
                            copy.delete(listingId);
                            setFavoriteIds(copy);
                          } else {
                            console.log('Creating favorite, payload=', { listingId });
                            await createFavorite(listingId);
                            const copy = new Set(favoriteIds);
                            copy.add(listingId);
                            setFavoriteIds(copy);
                          }
                        } catch (err: any) {
                          console.error('Favorite action failed:', err);
                        }
                      }}
                      className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"
                      aria-label="Toggle favorite"
                    >
                      <FaHeart className={`h-5 w-5 ${favoriteIds.has(car.id) ? 'text-red-500' : 'text-gray-400'}`} />
                    </button>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-grow">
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
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedListingId(car.id);
                      setSelectedDealerId(car.dealerId);
                      setShowPopup(true);
                    }}
                    className="flex-1 bg-[#7800B0] text-white py-2 px-4 rounded-full text-sm font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors my-5"
                  >
                    Request info
                  </button>
                </div>
              </div>
            </Link>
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
