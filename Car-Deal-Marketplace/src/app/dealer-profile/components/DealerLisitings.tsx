// // src/app/dealer-profile/components/DealerLisitings.tsx
// "use client";

// import Link from "next/link";
// import Image from "next/image";
// import { useState, useEffect, useMemo, useRef } from "react";
// import { FaHeart, FaPhone, FaMapMarkerAlt } from "react-icons/fa";
// import { IoMdInformationCircleOutline } from "react-icons/io";
// import { fetchAllListings, fetchDealerPublicProfile /* or add fetchDealerListings */ } from "@/lib/api";
// import LeadForm from "../../AllCars/components/CarCards/LeadForm";

// /* ================== Types aligned with Prisma/API ================== */
// type Dealer = {
//   id: string;
//   name: string;
//   email?: string;
//   phone?: string | null;
//   profileImage?: string | null;
// };

// type Overview = {
//   trim: string;
//   condition: string;
//   vin: string;
//   stockNumber: string;
//   bodyType: string;
// };

// type FuelEconomy = {
//   tankSize: string;
//   city: string;
//   highway: string;
//   combined: string;
// };

// type Measurements = {
//   doors: string;
//   frontLegroom: string;
//   backLegroom: string;
//   cargoVolume: string;
// };

// type History = {
//   accidentCount: number;
//   ownerCount: number;
//   hasCleanTitle: boolean;
// };

// type SafetyRatings = {
//   overall: number;
//   side: number;
//   frontal: number;
//   rollover: number;
// };

// type VehicleImage = {
//   id: string;
//   imageUrl: string;
//   sortOrder: number;
// };

// type CarListing = {
//   id: string;
//   dealerId: string;
//   dealer?: Dealer; // present when API includes dealer relation
//   title: string;
//   year: number;
//   make: string;
//   model: string;
//   price: number;
//   averageprice: number;
//   originalPrice: string;
//   mileage: string;
//   engine: string;
//   horsepower: string;
//   drivetrain: string;
//   transmission: string;
//   fuelType: string;
//   mpg: string;
//   exteriorColor: string;
//   interiorColor: string;
//   overview: Overview;
//   fuelEconomy: FuelEconomy;
//   measurements: Measurements;
//   safety: string[];
//   options: string[];
//   location: string;
//   latitude?: number;
//   longitude?: number;
//   locationCity?: string | null;
//   locationState?: string | null;
//   locationCountry?: string | null;
//   images?: (string | VehicleImage)[]; // ✅ Support both old and new formats
//   isFavorited?: boolean;
//   deal: string;
//   dealerRating?: number;
//   dealerReviewCount?: number;
//   dealAmountBelowMarket?: string;
//   sponsored?: string;
//   features?: string;
//   history: History;
//   safetyRatings: SafetyRatings;
//   createdAt?: string; // ISO string
// };

// /* ================== Local config ================== */

// type Props = { dealerId?: string };

// const CARD_MIN_WIDTH = 260; // px - adjust this to change min card width in the responsive grid

// /* ================== Component ================== */
// export default function DealerListings({ dealerId }: Props) {
//   const [allListings, setAllListings] = useState<CarListing[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [showPopup, setShowPopup] = useState(false);
//   const [selectedListingId, setSelectedListingId] = useState<string>("");
//   const [selectedDealerId, setSelectedDealerId] = useState<string>("");
//   const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
//   const [togglingFavorite, setTogglingFavorite] = useState<string | null>(null);
//   const [showEstModal, setShowEstModal] = useState(false);
//   const [modalCar, setModalCar] = useState<CarListing | null>(null);
//   const [closingEstModal, setClosingEstModal] = useState(false);
//   const [dealerProfiles, setDealerProfiles] = useState<Record<string, any>>({});
//   const closeTimeoutRef = useRef<number | null>(null);
//   const CARDS_PER_PAGE = 12; // Fixed at 12 items per page

//   useEffect(() => {
//     return () => {
//       if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
//     };
//   }, []);

//   const closeEstModal = () => {
//     if (closingEstModal) return;
//     setClosingEstModal(true);
//     if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
//     closeTimeoutRef.current = window.setTimeout(() => {
//       setShowEstModal(false);
//       setClosingEstModal(false);
//       setModalCar(null);
//       closeTimeoutRef.current = null;
//     }, 300);
//   };

//   // Reusable estimator (align with FinanceCalculator defaults)
//   const estimateMonthlyPayment = (
//     price: number,
//     termMonths = 72,
//     aprPercent = 5.5,
//     downPayment = 2350,
//     taxAmount = 0
//   ) => {
//     const totalFinanced = Math.max(0, (price || 0) + Number(taxAmount || 0) - Number(downPayment || 0));
//     const apr = (Number(aprPercent) || 0) / 100;
//     const monthlyRate = apr / 12;
//     if (termMonths <= 0 || totalFinanced <= 0) return 0;
//     if (monthlyRate === 0) return totalFinanced / termMonths;
//     return (
//       totalFinanced * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
//       (Math.pow(1 + monthlyRate, termMonths) - 1)
//     );
//   };

//   // Truncate title to a maximum of 28 characters (including ellipsis)
//   const truncateTitle = (c: CarListing) => {
//     const title = `${c.year} ${c.make} ${c.model}`;
//     const MAX = 28;
//     if (!title) return "";
//     if (title.length <= MAX) return title;
//     return title.slice(0, MAX - 3) + "...";
//   };

//   // Format location from listing fields (prefer DB fields: locationCity/state/country)
//   const formatLocation = (c: CarListing) => {
//     const parts: string[] = [];
//     if (c.locationCity) parts.push(c.locationCity);
//     if (c.locationState) parts.push(c.locationState);
//     if (c.locationCountry) parts.push(c.locationCountry);
//     if (parts.length) return parts.join(', ');
//     if (c.latitude !== undefined && c.longitude !== undefined) return `${c.latitude.toFixed(3)}, ${c.longitude.toFixed(3)}`;
//     if (c.location) return c.location;
//     return 'Unknown location';
//   };

//   // Fetch live listings from backend API filtered by dealerId
//   useEffect(() => {
//     async function loadCars() {
//       try {
//         setLoading(true);
//         setError(null);

//         // Pass dealerId to API so backend filters the results
//         const raw = await fetchAllListings(dealerId);

//         // Normalize API response to an array — API may return [] or { data: [] } / { listings: [] }
//         let cars: CarListing[] = [];
//         if (Array.isArray(raw)) {
//           cars = raw as CarListing[];
//         } else if (raw && typeof raw === "object") {
//           const r = raw as Record<string, unknown>;
//           if (Array.isArray(r.data)) cars = r.data as CarListing[];
//           else if (Array.isArray(r.listings)) cars = r.listings as CarListing[];
//           else if (Array.isArray(r.results)) cars = r.results as CarListing[];
//           else {
//             console.warn("fetchAllListings returned unexpected shape:", raw);
//             cars = [];
//           }
//         } else {
//           console.warn("fetchAllListings returned non-array/non-object:", raw);
//           cars = [];
//         }

//         console.log('✅ Listings loaded for dealer:', dealerId, 'Count:', cars.length);

//         setAllListings(cars ?? []);
//         setCurrentPage(1); // reset page on dealer change
//       } catch (err: unknown) {
//         console.error(err);
//         const msg = err instanceof Error ? err.message : String(err);
//         setError(msg || "Failed to load car listings.");
//         setAllListings([]);
//       } finally {
//         setLoading(false);
//       }
//     }
//     loadCars();
//   }, [dealerId]);

//   // Fetch public dealer profiles for listings (cache by dealerId)
//   useEffect(() => {
//     if (!allListings || allListings.length === 0) return;
//     let cancelled = false;

//     const uniqueIds = Array.from(new Set(allListings.map((c) => c.dealerId).filter(Boolean)));
//     const idsToFetch = uniqueIds.filter((id) => !dealerProfiles[id]);
//     if (idsToFetch.length === 0) return;

//     (async () => {
//       for (const id of idsToFetch) {
//         if (cancelled) break;
//         try {
//           const profile = await fetchDealerPublicProfile(id);
//           if (cancelled) break;
//           setDealerProfiles((prev) => ({ ...prev, [id]: profile }));
//         } catch (err) {
//           // ignore individual fetch errors
//           console.warn('Failed to fetch dealer profile', id, err);
//         }
//       }
//     })();

//     return () => { cancelled = true; };
//   }, [allListings, dealerProfiles]);

//   // Memoized pagination on the already-filtered data
//   const totalPages = useMemo(
//     () => Math.ceil(allListings.length / CARDS_PER_PAGE) || 1,
//     [allListings.length, CARDS_PER_PAGE]
//   );

//   const paginatedCars = useMemo(
//     () =>
//       allListings.slice(
//         (currentPage - 1) * CARDS_PER_PAGE,
//         currentPage * CARDS_PER_PAGE
//       ),
//     [allListings, currentPage, CARDS_PER_PAGE]
//   );



//   // Loading and error states
//   if (loading) return <div className="p-6 text-center">Loading cars...</div>;
//   if (error) return <div className="p-6 text-red-500">{error}</div>;
//   if (!allListings.length)
//     return (
//       <div className="p-6 text-gray-500">
//         {dealerId ? "No listings found for this dealer." : "No listings found."}
//       </div>
//     );

//   return (
//     <div className="w-full flex flex-col items-start max-w-7xl mx-auto my-12 px-4">
//       <style>{`
//         .car-card-image { aspect-ratio: 16/10; width: 100%; }
//         @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
//         .car-grid { grid-template-columns: repeat(auto-fit, minmax(${CARD_MIN_WIDTH}px, 1fr)); }
//         /* Force fixed column counts at larger breakpoints so single items don't expand */
//         @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
//         /* At lg (1024px) use 3 columns; at xl (1280px) use 4 columns */
//         @media (min-width: 1024px) { .car-grid { grid-template-columns: repeat(3, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
//         @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(4, minmax(${CARD_MIN_WIDTH}px, 1fr)); } }
//       `}</style>
//       {/* Card Grid: fluid responsive columns with max columns on larger screens */}
//       <div className="grid gap-6 w-full items-stretch car-grid">
//         {paginatedCars.map((car) => {
//           // Extract imageUrl from first image
//           const firstImage = car.images?.[0];
//           const imageUrl = firstImage
//             ? typeof firstImage === 'string'
//               ? firstImage
//               : firstImage.imageUrl
//             : "/AllCars/carskeletonimage.webp";

//           const estMonthly = Math.round(estimateMonthlyPayment(car.price ?? 0));
//           const formattedEstMonthly = estMonthly.toLocaleString();
//           const FAKE_DEALER_DISPLAY = '(833) 726-1126';
//           const FAKE_DEALER_TEL = '8337261126';
//           const dealer = (car as any).dealer || {};
//           const profileFromMap = dealerProfiles[car.dealerId] || {};
//           const dealerFakeDisplay = dealer.fakePhone || dealer.fake_phone || profileFromMap.fakePhone || profileFromMap.fake_phone || null;
//           // Normalize tel (digits only) when coming from a formatted display
//           const normalizeTel = (s: string | undefined | null) => s ? String(s).replace(/[^0-9+]/g, '') : '';
//           const telFromFake = dealerFakeDisplay ? normalizeTel(dealerFakeDisplay) : '';
//           const telFromReal = dealer.phone ? normalizeTel(dealer.phone) : (profileFromMap.phone ? normalizeTel(profileFromMap.phone) : '');
//           const telNumber = telFromFake || telFromReal || FAKE_DEALER_TEL;
//           const displayPhone = dealerFakeDisplay || FAKE_DEALER_DISPLAY;

//           return (
//             <div
//               key={car.id}
//               className="group cursor-pointer w-full"
//               onClick={(e: any) => {
//                 const el = e.target as HTMLElement;
//                 if (el && el.closest && el.closest('button, a')) return;
//                 window.location.href = `/AllCars/${car.id}`;
//               }}
//               role="link"
//               tabIndex={0}
//               onKeyDown={(e) => { if (e.key === 'Enter') window.location.href = `/AllCars/${car.id}`; }}
//             >
//               <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col h-full">
//                 {/* Image Section */}
//                 <div className="relative mt-0 px-2 w-full car-card-image">
//                   <Image
//                     src={imageUrl}
//                     alt={`${car.year} ${car.make} ${car.model}`}
//                     fill
//                     className="object-cover "
//                     sizes="(min-width:1280px) 33vw, (min-width:1024px) 50vw, 100vw"
//                     priority
//                   />
//                   <div className="absolute left-3 top-3 bg-white/90 text-xs text-gray-600 px-3 py-1 rounded-full flex items-center gap-1">
//                     <FaMapMarkerAlt className="text-gray-500 h-4 w-4" /> {formatLocation(car)}
//                   </div>
//                   <button
//                     type="button"
//                     className={`absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 group/heart ${togglingFavorite === car.id ? 'cursor-wait' : 'cursor-pointer'}`}
//                     aria-label="Toggle favorite"
//                     onClick={(e) => {
//                       e.stopPropagation();

//                       const listingId = car.id;
//                       if (togglingFavorite === listingId) return;
//                       setTogglingFavorite(listingId);

//                       const isFav = favoriteIds.has(listingId);
//                       setFavoriteIds((prev) => {
//                         const copy = new Set(prev);
//                         if (isFav) copy.delete(listingId);
//                         else copy.add(listingId);
//                         return copy;
//                       });

//                       setTimeout(() => setTogglingFavorite(null), 300);
//                     }}
//                   >
//                     <FaHeart
//                       className={`h-5 w-5 transition-all duration-200 ${
//                         favoriteIds.has(car.id)
//                           ? 'text-red-500 drop-shadow-sm'
//                           : 'text-gray-400 group-hover/heart:text-red-300'
//                       }`}
//                     />
//                   </button>
//                 </div>

//                 {/* Content */}
//                 <div className="p-4 flex flex-col grow justify-between">
//                   <div>
//                     <h3 className="font-bold text-gray-900 mb-2 text-base">
//                       {truncateTitle(car)}
//                     </h3>

//                     <div className="flex items-start justify-between">
//                       <div className="text-sm text-gray-700 mt-0.5">
//                         {car.trim && <div className="text-md text-gray-800 mb-1">{car.trim.length > 24 ? car.trim.slice(0, 22) + '...' : car.trim}</div>}
//                         <div className="font-bold">{new Intl.NumberFormat('en-US').format(parseInt(car.mileage) || 0)} mi</div>
//                       </div>

//                       <div className="text-right">
//                         <div className="text-xl font-bold text-[#7800B0]">{'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}</div>
//                         <button
//                           type="button"
//                           onClick={(e) => { e.stopPropagation(); setClosingEstModal(false); setModalCar(car); setShowEstModal(true); }}
//                           className="text-xs text-gray-500 flex items-center hover:text-[#7800B0] hover:underline cursor-pointer"
//                           aria-label="View estimate details"
//                         >
//                           <IoMdInformationCircleOutline size={13} className="mr-1" />Est. ${formattedEstMonthly}/mo
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="mt-4 flex w-full">
//                     <button
//                       type="button"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setSelectedListingId(car.id);
//                         setSelectedDealerId(car.dealerId);
//                         setShowPopup(true);
//                       }}
//                       className="w-full bg-[#7800B0] text-white py-2 px-2 rounded-full text-xs font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors"
//                     >
//                       Check Availability
//                     </button>
//                   </div>
//                 </div>

//                 {/* Footer */}
//                 <div className="px-4 py-3 bg-[#F7EBFF] rounded-b-2xl flex items-center justify-between gap-2">
//                   <div className="flex items-center gap-2 text-sm text-gray-700">
//                     <FaPhone className="text-gray-500 h-4 w-4" />
//                     {displayPhone && displayPhone !== 'Not provided' ? (
//                       <a
//                         href={`tel:${telNumber}`}
//                         onClick={(e) => e.stopPropagation()}
//                         className="font-medium text-gray-800 hover:underline"
//                       >
//                         {displayPhone}
//                       </a>
//                     ) : (
//                       <span className="font-medium text-gray-800">{displayPhone}</span>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       {/* Pagination */}
//       <div className="flex gap-2 mt-10 w-full justify-center">
//         {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
//           <button
//             key={page}
//             onClick={() => setCurrentPage(page)}
//             className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page ? "bg-[#7800B0] text-white" : "hover:bg-[#7800B0]/10"
//               }`}
//           >
//             {String(page).padStart(2, "0")}
//           </button>
//         ))}
//       </div>
//       {/* LeadForm modal (reused) */}
//       {showPopup && (
//         <LeadForm
//           listingId={selectedListingId}
//           dealerId={selectedDealerId}
//           onClose={() => setShowPopup(false)}
//         />
//       )}

//       {/* Estimate details modal */}
//       {showEstModal && modalCar && (
//         <div
//           className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 ${closingEstModal ? 'overlay-fade-out' : ''}`}
//           onClick={() => closeEstModal()}
//         >
//           <div className={`bg-white rounded-t-xl sm:rounded-xl w-full sm:max-w-lg p-6 space-y-6 mx-0 sm:mx-auto estimate-modal ${closingEstModal ? 'closing' : ''}`} onClick={(e) => e.stopPropagation()}>
//             <div className="flex items-start justify-between">
//               <h3 className="text-lg font-semibold text-gray-900">Estimated monthly payment</h3>
//               <button onClick={closeEstModal} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
//             </div>

//             <div className="text-center">
//               <div className="text-3xl md:text-4xl font-bold text-black">Est. ${new Intl.NumberFormat('en-US').format(Math.round(estimateMonthlyPayment(modalCar.price ?? 0)))}/mo*</div>
//             </div>

//             <div className="bg-gray-50 rounded-lg p-4 grid grid-cols-3 gap-4 text-sm">
//               <div className="text-center">
//                 <div className="font-semibold text-black">${Math.max(0, Math.min(2350, modalCar.price ?? 0)).toLocaleString()}</div>
//                 <div className="text-gray-600">Down payment</div>
//               </div>

//               <div className="text-center">
//                 <div className="font-semibold text-black">72</div>
//                 <div className="text-gray-600">Months</div>
//               </div>

//               <div className="text-center">
//                 <div className="font-semibold text-black">Excellent (750-850)</div>
//                 <div className="text-gray-600">Credit score</div>
//               </div>

//               <div className="text-center">
//                 <div className="font-semibold text-black">${new Intl.NumberFormat('en-US').format(modalCar.price ?? 0)}</div>
//                 <div className="text-gray-600">Vehicle price</div>
//               </div>

//               <div className="text-center">
//                 <div className="font-semibold text-black">{(5.5).toFixed(1)}%</div>
//                 <div className="text-gray-600">Est. APR</div>
//               </div>
//             </div>

//             <p className="text-xs text-gray-600">*Estimated payments are provided by <a href="https://cardealmarketplace.com" rel="noopener noreferrer" className="underline">cardealmarketplace.com</a> for informational purposes only. These estimates are based on the details you provide, including location data such as ZIP code where applicable. They do not include additional costs such as title, registration fees, lien fees, documentation charges, or any other government-imposed or transaction-related fees associated with the purchase or financing of a vehicle. Additional taxes or charges may apply depending on your jurisdiction. These estimates are not a financing offer, credit approval, or guarantee from any seller or lender. Final payment terms, interest rates, and conditions may vary depending on the lender and buyer eligibility.</p>
//           </div>
//         </div>
//       )}

//       <style>{`
//         /* Estimate modal bottom-sheet animation for small screens (flush to edges) */
//         @media (max-width: 640px) {
//           .estimate-modal {
//             border-top-left-radius: 1rem;
//             border-top-right-radius: 1rem;
//             border-bottom-left-radius: 0;
//             border-bottom-right-radius: 0;
//             width: 100vw;
//             max-width: 100vw;
//             margin: 0;
//             transform: translateY(100%);
//             animation: cd-slide-up 300ms ease-out forwards;
//             padding-bottom: calc(1.5rem + env(safe-area-inset-bottom)); /* ensure safe area for home indicator */
//           }
//           .estimate-modal.closing { animation: cd-slide-down 300ms ease-in forwards; }
//           .overlay-fade-out { animation: cd-fade-out 240ms ease-out forwards; }
//         }

//         @keyframes cd-slide-up {
//           from { transform: translateY(100%); }
//           to   { transform: translateY(0); }
//         }
//         @keyframes cd-slide-down {
//           from { transform: translateY(0); }
//           to   { transform: translateY(100%); }
//         }
//         @keyframes cd-fade-out {
//           from { background-color: rgba(0,0,0,0.5); }
//           to   { background-color: rgba(0,0,0,0); }
//         }
//       `}</style>
//     </div>
//   );
// }


// src/app/dealer-profile/components/DealerLisitings.tsx
"use client";

import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import { FaCarSide, FaMapMarkerAlt, FaTachometerAlt } from "react-icons/fa";
import { fetchAllListings } from "@/lib/api";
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

const CARD_MIN_WIDTH = 380; // px - adjust this to change min card width in the responsive grid

/* ================== Component ================== */
export default function DealerListings({ dealerId }: Props) {
  const [allListings, setAllListings] = useState<CarListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string>("");
  const [selectedDealerId, setSelectedDealerId] = useState<string>("");
  const [showEstModal, setShowEstModal] = useState(false);
  const [modalCar, setModalCar] = useState<CarListing | null>(null);
  const [closingEstModal, setClosingEstModal] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const CARDS_PER_PAGE = 12; // Fixed at 12 items per page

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

  // Fetch live listings from backend API filtered by dealerId
  useEffect(() => {
    async function loadCars() {
      try {
        setLoading(true);
        setError(null);

        // Pass dealerId to API so backend filters the results
        const raw = await fetchAllListings(dealerId);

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

        console.log('✅ Listings loaded for dealer:', dealerId, 'Count:', cars.length);

        setAllListings(cars ?? []);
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
    <div className="mx-auto my-12 flex w-full max-w-7xl flex-col items-center px-4">
      <style>{`
        .car-card-image { aspect-ratio: 1.42/1; width: 100%; }
        @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
        .car-grid {
          grid-template-columns: repeat(auto-fit, minmax(min(100%, ${CARD_MIN_WIDTH}px), ${CARD_MIN_WIDTH}px));
          justify-content: center;
        }
        @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, ${CARD_MIN_WIDTH}px); } }
        @media (min-width: 1024px) { .car-grid { grid-template-columns: repeat(3, ${CARD_MIN_WIDTH}px); } }
        @media (min-width: 1536px) { .car-grid { grid-template-columns: repeat(4, ${CARD_MIN_WIDTH}px); } }
      `}</style>
      {/* Card Grid: fluid responsive columns with max columns on larger screens */}
      <div className="car-grid grid w-full items-stretch gap-6">
        {paginatedCars.map((car) => {
          // Extract imageUrl from first image
          const firstImage = car.images?.[0];
          const imageUrl = firstImage
            ? typeof firstImage === 'string'
              ? firstImage
              : firstImage.imageUrl
            : "/AllCars/carskeletonimage.webp";

          const bodyType =
            car?.overview?.bodyType ||
            (typeof (car as any).bodyType === "string" ? (car as any).bodyType : "") ||
            "Sedan";
          const mileageLabel = `${new Intl.NumberFormat("en-US").format(
            Number(car.mileage) || 0
          )} Miles`;
          const locationLabel =
            car.locationCity ||
            car.locationState ||
            formatLocation(car) ||
            "New York";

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
              <div className="flex h-full flex-col rounded-[22px] border border-[#ece8f1] bg-[#999999]/25 p-[10px] shadow-[0_8px_24px_rgba(30,18,56,0.06)] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_32px_rgba(30,18,56,0.1)]">
                {/* Image Section */}
                <div className="relative w-full overflow-hidden rounded-[18px] car-card-image">
                  <Image
                    src={imageUrl}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    fill
                    className="object-cover"
                    sizes="(min-width:1280px) 33vw, (min-width:1024px) 50vw, 100vw"
                    priority
                  />
                </div>

                {/* Content */}
                <div className="flex grow flex-col px-[6px] pb-[6px] pt-4">
                  <div>
                    <h3 className="line-clamp-2 min-h-[58px] text-2xl font-semibold leading-[1.35] tracking-[-0.02em] text-[#2d2a2e]">
                      {`${car.year} ${car.make} ${car.model}`}
                    </h3>
                    <div className="mt-4 text-2xl font-bold leading-none tracking-[-0.03em] text-[#8c14d8]">
                      {'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2 text-md text-[#7a7582]">
                      <div className="flex min-w-0 items-center gap-2">
                        <FaCarSide className="h-3.5 w-3.5 shrink-0 text-[#5c5a61]" />
                        <span className="truncate">{bodyType}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setClosingEstModal(false);
                          setModalCar(car);
                          setShowEstModal(true);
                        }}
                        className="flex min-w-0 items-center gap-2 text-left transition hover:text-[#8c14d8]"
                        aria-label="View estimate details"
                      >
                        <FaTachometerAlt className="h-3.5 w-3.5 shrink-0 text-[#5c5a61]" />
                        <span className="truncate">{mileageLabel}</span>
                      </button>
                      <div className="flex min-w-0 items-center gap-2">
                        <FaMapMarkerAlt className="h-3.5 w-3.5 shrink-0 text-[#5c5a61]" />
                        <span className="truncate">{locationLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex w-full">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedListingId(car.id);
                        setSelectedDealerId(car.dealerId);
                        setShowPopup(true);
                      }}
                      className="h-[44px] w-full rounded-[12px] border border-[#8c14d8] bg-white px-4 text-[14px] font-medium text-[#8c14d8] transition hover:bg-[#8c14d8] hover:text-white"
                    >
                      Check Availability
                    </button>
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

            <p className="text-xs text-gray-600">*Estimated payments are provided by <a href="https://cardealmarketplace.com" rel="noopener noreferrer" className="underline">cardealmarketplace.com</a> for informational purposes only. These estimates are based on the details you provide, including location data such as ZIP code where applicable. They do not include additional costs such as title, registration fees, lien fees, documentation charges, or any other government-imposed or transaction-related fees associated with the purchase or financing of a vehicle. Additional taxes or charges may apply depending on your jurisdiction. These estimates are not a financing offer, credit approval, or guarantee from any seller or lender. Final payment terms, interest rates, and conditions may vary depending on the lender and buyer eligibility.</p>
          </div>
        </div>
      )}

      <style>{`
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
    </div>
  );
}