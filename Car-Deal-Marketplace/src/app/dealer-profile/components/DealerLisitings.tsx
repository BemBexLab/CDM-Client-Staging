// src/app/dealer-profile/components/DealerLisitings.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { FaHeart, FaPhone, FaMapMarkerAlt, FaEnvelope } from "react-icons/fa";
import { FiMoreHorizontal } from "react-icons/fi";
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
// Helper: try to extract dealer id from various API shapes without using `any`
function extractDealerId(obj: unknown): string | number | undefined {
  const o = obj as Record<string, unknown>;
  const candidates = [
    o["dealerId"],
    o["dealer_id"],
    o["dealerID"],
    o["id"],
  ];
  for (const cand of candidates) {
    if (typeof cand === "string" || typeof cand === "number") return cand;
  }
  const dealer = o["dealer"] as Record<string, unknown> | undefined;
  if (dealer) {
    const dCandidates = [dealer["id"], dealer["dealerId"], dealer["dealer_id"]];
    for (const dc of dCandidates) {
      if (typeof dc === "string" || typeof dc === "number") return dc;
    }
  }
  return undefined;
}

type Props = { dealerId?: string };

/* ================== Component ================== */
export default function DealerListings({ dealerId }: Props) {
  const [allListings, setAllListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [cardsPerRow, setCardsPerRow] = useState(3);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [selectedDealerId, setSelectedDealerId] = useState<string>("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);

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
          ? cars.filter((c) => {
            const idCandidate = extractDealerId(c);
            return String(idCandidate) === String(dealerId);
          })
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

  // Dynamically determine cards per row based on screen width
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

  const CARDS_PER_PAGE = cardsPerRow * 4;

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

  // Generate compact pagination with ellipsis
  const getPagination = () => {
    const pages: (number | string)[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        pages.push(i);
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push("...");
      }
    }
    return pages.filter((item, index, arr) =>
      item === "..." ? arr[index - 1] !== "..." : true
    );
  };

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
    <div className="w-full max-w-7xl mx-auto flex flex-col items-center my-12">
      <style>{`.car-grid-responsive { } @media (min-width: 1700px) { .car-grid-responsive { grid-template-columns: repeat(4, minmax(0,1fr)) !important; } }`}</style>
      {/* Card Grid */}
      <div className="grid car-grid-responsive grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 place-items-center w-full">
        {paginatedCars.map((car) => {
          // Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const imageUrl = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/placeholder.svg";

          const estMonthly = car.price ? Math.round(car.price / 40) : 0;
          const FAKE_DEALER_DISPLAY = '(833) 726-1126';

          return (
            <Link
              href={`/AllCars/${car.id}`}
              key={car.id}
              className="block group"
              prefetch={false}
            >
              <div className="w-[290px] h-[420px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col">
                {/* Image Section */}
                <div className="relative mt-2 px-2">
                  <Image
                    src={imageUrl}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    width={400}
                    height={180}
                    className="w-full h-[180px] object-cover rounded-xl"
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
                      e.preventDefault();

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
                      <div className="text-sm text-gray-700">
                        <div className="font-medium">{car.mileage}</div>
                        <div className="text-xs text-gray-500 mt-1">{car.engine ?? "Engine info"}</div>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-bold text-[#7800B0]">{'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}</div>
                        <div className="text-xs text-gray-500">Est. ${estMonthly.toLocaleString()}/mo</div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setSelectedListingId(car.id);
                        setSelectedDealerId(car.dealerId);
                        setShowPopup(true);
                      }}
                      className="bg-[#7800B0] text-white py-2 px-2 rounded-full text-xs font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
                    >
                      Check Availability
                    </button>

                    <a
                      href={`tel:${FAKE_DEALER_DISPLAY.replace(/[^0-9+]/g, '')}`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-2 text-xs text-gray-800"
                    >
                      <FaPhone className="text-[#7800B0] h-4 w-4" />
                      {FAKE_DEALER_DISPLAY}
                    </a>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-[#F7EBFF] rounded-b-2xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <FaEnvelope className="text-gray-500 h-4 w-4" />
                    {car.dealer?.email ? (
                      <a
                        href={`mailto:${car.dealer.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-gray-800 hover:underline"
                      >
                        {car.dealer.email}
                      </a>
                    ) : (
                      <span className="font-medium text-gray-800">Not provided</span>
                    )}
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); e.preventDefault(); }} className="p-2 rounded-full hover:bg-[#eee]">
                    <FiMoreHorizontal />
                  </button>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex gap-2 mt-10">
          {getPagination().map((page, i) =>
            page === "..." ? (
              <span
                key={`ellipsis-${i}`}
                className="px-3 py-2 text-[#7800B0] font-medium text-sm"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => setCurrentPage(Number(page))}
                className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page
                  ? "bg-[#7800B0] text-white"
                  : "hover:bg-[#7800B0]/10"
                  }`}
              >
                {String(page).padStart(2, "0")}
              </button>
            )
          )}
        </div>
      )}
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
