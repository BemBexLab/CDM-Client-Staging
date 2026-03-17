// src/app/dealer-profile/components/DealerLisitings.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { HeartIcon } from "@heroicons/react/24/outline";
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
      {/* Card Grid */}
      <div
        className="grid 
        grid-cols-1 
        sm:grid-cols-1
        md:grid-cols-2
        lg:grid-cols-3 
        xl:grid-cols-4 
        gap-6
        place-items-center
        w-full"
      >
        {paginatedCars.map((car) => {
          // ✅ NEW: Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const img0 = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/placeholder.svg";


          return (
            <Link
              href={`/AllCars/${car.id}`}
              key={car.id}
              className="block group"
              prefetch={false}
            >
              <div className="w-[280px] h-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg transition-shadow flex flex-col">
                {/* Image */}
                <div className="relative mt-4 px-2">
                  <Image
                    src={img0}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    width={400}
                    height={150}
                    className="w-full h-[150px] object-cover rounded-lg"
                    priority
                  />
                  <button
                    aria-label="favorite"
                    className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"
                  >
                    <HeartIcon className="h-5 w-5 text-gray-400" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-grow">
                  {car.sponsored && (
                    <p className="text-xs text-black mb-2">{car.sponsored}</p>
                  )}

                  <h3 className="font-bold text-gray-900 mb-2 text-base">
                    {car.year} {car.make} {car.model}
                  </h3>

                  <div className="mb-3">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[18px] text-black font-medium leading-tight">
                          {car.mileage}
                        </span>
                        <span className="text-[24px] font-bold text-[#7800B0] leading-tight">
                          ${car.price.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline mt-1">
                        <span className="text-[15px] text-black font-normal">
                          {car.engine}
                        </span>
                        {/* <span className="text-[15px] text-black font-normal leading-tight">
                          Est. {car.originalPrice}
                        </span> */}
                      </div>
                    </div>
                  </div>

                  {/* <div className="flex justify-end mb-3">
                    <div className="flex items-center gap-1">
                      <Image src={dealIcon} alt={car.deal} width={18} height={18} />
                      <span className="text-sm font-semibold text-black">
                        {car.deal}
                      </span>
                    </div>
                  </div> */}

                  {car.features && (
                    <p className="text-[15px] text-gray-600 mb-4">{car.features}</p>
                  )}

                  <div className="flex gap-6 mb-3 flex-col sm:flex-row">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedListingId(car.id);
                        setSelectedDealerId(car.dealerId);
                        setShowPopup(true);
                      }}
                      className="flex-1 bg-[#7800B0] text-white py-2 px-4 rounded-full text-sm font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
                    >
                      Request info
                    </button>
                  </div>
                </div>

                {/* <div className="bg-[#EFE3F5] px-5 py-2 flex items-center justify-between rounded-b-2xl">
                  <span className="text-[15px] text-black">{car.location}</span>
                  <span className="flex gap-1 items-center">
                    <span className="w-2 h-2 bg-[#7800B0] rounded-full inline-block" />
                    <span className="w-2 h-2 bg-[#7800B0] rounded-full inline-block" />
                    <span className="w-2 h-2 bg-[#7800B0] rounded-full inline-block" />
                  </span>
                </div> */}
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
