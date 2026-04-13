// src/app/dealer-profile/components/DealerLisitings.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { FaHeart, FaPhone, FaMapMarkerAlt } from "react-icons/fa";
import { fetchAllListings /* or add fetchDealerListings */ } from "@/lib/api";
import LeadForm from "../../AllCars/components/CarCards/LeadForm";

/* ================== Types aligned with Prisma/API ================== */
type Dealer = {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  profileImage?: string | null;
};

type Overview = {
  trim: string;
  condition: string;
  vin: string;
  stockNumber: string;
  bodyType: string;
};

type FuelEconomy = {
  tankSize: string;
  city: string;
  highway: string;
  combined: string;
};

type Measurements = {
  doors: string;
  frontLegroom: string;
  backLegroom: string;
  cargoVolume: string;
};

type History = {
  accidentCount: number;
  ownerCount: number;
  hasCleanTitle: boolean;
};

type SafetyRatings = {
  overall: number;
  side: number;
  frontal: number;
  rollover: number;
};

type VehicleImage = {
  id: string;
  imageUrl: string;
  sortOrder: number;
};

type CarListing = {
  id: string;
  dealerId: string;
  dealer?: Dealer; // present when API includes dealer relation
  title: string;
  year: number;
  make: string;
  model: string;
  price: number;
  averageprice: number;
  originalPrice: string;
  mileage: string;
  engine: string;
  horsepower: string;
  drivetrain: string;
  transmission: string;
  fuelType: string;
  mpg: string;
  exteriorColor: string;
  interiorColor: string;
  overview: Overview;
  fuelEconomy: FuelEconomy;
  measurements: Measurements;
  safety: string[];
  options: string[];
  location: string;
  latitude?: number;
  longitude?: number;
  locationCity?: string | null;
  locationState?: string | null;
  locationCountry?: string | null;
  images?: (string | VehicleImage)[]; // ✅ Support both old and new formats
  isFavorited?: boolean;
  deal: string;
  dealerRating?: number;
  dealerReviewCount?: number;
  dealAmountBelowMarket?: string;
  sponsored?: string;
  features?: string;
  history: History;
  safetyRatings: SafetyRatings;
  createdAt?: string; // ISO string
};

/* ================== Local config ================== */

type Props = { dealerId?: string };

const CARD_MIN_WIDTH = 260; // px - adjust this to change min card width in the responsive grid

/* ================== Component ================== */
export default function DealerListings({ dealerId }: Props) {
  const [allListings, setAllListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [selectedDealerId, setSelectedDealerId] = useState<string>("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);
  const CARDS_PER_PAGE = 12; // Fixed at 12 items per page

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
    if (c.location) return c.location;
    return 'Unknown location';
  };

  // Fetch live listings from backend API (all, then filter by dealer if provided)
  useEffect(() => {
    async function loadCars() {
      try {
        setLoading(true);
        setError(null);

        // OPTION A (no backend change): get all and filter on client
        const raw = await fetchAllListings();

        // Normalize API response to an array — API may return [] or { data: [] } / { listings: [] }
        let cars: CarListing[] = [];
        if (Array.isArray(raw)) {
          cars = raw as CarListing[];
        } else if (raw && typeof raw === "object") {
          const r = raw as Record<string, unknown>;
          if (Array.isArray(r.data)) cars = r.data as CarListing[];
          else if (Array.isArray(r.listings)) cars = r.listings as CarListing[];
          else if (Array.isArray(r.results)) cars = r.results as CarListing[];
          else {
            console.warn("fetchAllListings returned unexpected shape:", raw);
            cars = [];
          }
        } else {
          console.warn("fetchAllListings returned non-array/non-object:", raw);
          cars = [];
        }

        const filtered = dealerId
          ? cars.filter((c) => String(c.dealerId) === String(dealerId))
          : cars;

        setAllListings(filtered ?? []);
        setCurrentPage(1); // reset page on dealer change
      } catch (err: unknown) {
        console.error(err);
        const msg = err instanceof Error ? err.message : String(err);
        setError(msg || "Failed to load car listings.");
        setAllListings([]);
      } finally {
        setLoading(false);
      }
    }
    loadCars();
  }, [dealerId]);

  // Memoized pagination on the already-filtered data
  const totalPages = useMemo(
    () => Math.ceil(allListings.length / CARDS_PER_PAGE) || 1,
    [allListings.length, CARDS_PER_PAGE]
  );

  const paginatedCars = useMemo(
    () =>
      allListings.slice(
        (currentPage - 1) * CARDS_PER_PAGE,
        currentPage * CARDS_PER_PAGE
      ),
    [allListings, currentPage, CARDS_PER_PAGE]
  );



  // Loading and error states
  if (loading) return <div className="p-6 text-center">Loading cars...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!allListings.length)
    return (
      <div className="p-6 text-gray-500">
        {dealerId ? "No listings found for this dealer." : "No listings found."}
      </div>
    );

  return (
    <div className="w-full flex flex-col items-start max-w-7xl mx-auto my-12 px-4">
      <style>{`
        .car-card-image { aspect-ratio: 16/10; width: 100%; }
        @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
        .car-grid { grid-template-columns: repeat(auto-fit, minmax(${CARD_MIN_WIDTH}px, 1fr)); }
        /* Force fixed column counts at larger breakpoints so single items don't expand */
        @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
        /* At lg (1024px) use 3 columns; at xl (1280px) use 4 columns */
        @media (min-width: 1024px) { .car-grid { grid-template-columns: repeat(3, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
        @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(4, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
      `}</style>
      {/* Card Grid: fluid responsive columns with max columns on larger screens */}
      <div className="grid gap-6 w-full items-stretch car-grid">
        {paginatedCars.map((car) => {
          // Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const imageUrl = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/AllCars/carskeletonimage.webp";

          const estMonthly = car.price ? Math.round(car.price / 40) : 0;
          const FAKE_DEALER_DISPLAY = '(833) 726-1126';

          return (
            <div
              key={car.id}
              className="group cursor-pointer w-full"
              onClick={(e: any) => {
                const el = e.target as HTMLElement;
                if (el && el.closest && el.closest('button, a')) return;
                window.location.href = `/AllCars/${car.id}`;
              }}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') window.location.href = `/AllCars/${car.id}`; }}
            >
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col h-full">
                {/* Image Section */}
                <div className="relative mt-2 px-2 w-full car-card-image">
                  <Image
                    src={imageUrl}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    fill
                    className="object-cover rounded-xl"
                    sizes="(min-width:1280px) 33vw, (min-width:1024px) 50vw, 100vw"
                    priority
                  />
                  <div className="absolute left-3 top-3 bg-white/90 text-xs text-gray-600 px-3 py-1 rounded-full flex items-center gap-1">
                    <FaMapMarkerAlt className="text-gray-500 h-4 w-4" /> {formatLocation(car)}
                  </div>
                  <button
                    type="button"
                    className={`absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 group/heart ${togglingFavorite === car.id ? 'cursor-wait' : 'cursor-pointer'}`}
                    aria-label="Toggle favorite"
                    onClick={(e) => {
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

                      setTimeout(() => setTogglingFavorite(null), 300);
                    }}
                  >
                    <FaHeart
                      className={`h-5 w-5 transition-all duration-200 ${
                        favoriteIds.has(car.id)
                          ? 'text-red-500 drop-shadow-sm'
                          : 'text-gray-400 group-hover/heart:text-red-300'
                      }`}
                    />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col grow justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2 text-base">
                      {truncateTitle(car)}
                    </h3>

                    <div className="flex items-start justify-between">
                      <div className="text-sm text-gray-700 mt-0.5">
                        {car.trim && <div className="text-md text-gray-800 mb-1">{car.trim.length > 24 ? car.trim.slice(0, 22) + '...' : car.trim}</div>}
                        <div className="font-bold">{new Intl.NumberFormat('en-US').format(parseInt(car.mileage) || 0)} mi</div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-bold text-[#7800B0]">{'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}</div>
                        <div className="text-xs text-gray-500">Est. ${estMonthly.toLocaleString()}/mo</div>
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
                        setShowPopup(true);
                      }}
                      className="w-full bg-[#7800B0] text-white py-2 px-2 rounded-full text-xs font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
                    >
                      Check Availability
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-[#F7EBFF] rounded-b-2xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <FaPhone className="text-gray-500 h-4 w-4" />
                    {FAKE_DEALER_DISPLAY && FAKE_DEALER_DISPLAY !== 'Not provided' ? (
                      <a
                        href={`tel:${FAKE_DEALER_DISPLAY.replace(/[^0-9+]/g, '')}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-gray-800 hover:underline"
                      >
                        {FAKE_DEALER_DISPLAY}
                      </a>
                    ) : (
                      <span className="font-medium text-gray-800">{FAKE_DEALER_DISPLAY}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex gap-2 mt-10 w-full justify-center">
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
      {/* LeadForm modal (reused) */}
      {showPopup && (
        <LeadForm
          listingId={selectedListingId}
          dealerId={selectedDealerId}
          onClose={() => setShowPopup(false)}
        />
      )}
    </div>
  );
}
