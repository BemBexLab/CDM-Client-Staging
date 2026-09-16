// "use client";

// import Image from "next/image";
// import { useState, useEffect, useRef } from "react";
// import { FaHeart, FaPhone } from "react-icons/fa";
// import { IoMdInformationCircleOutline } from "react-icons/io";
// import { FiActivity, FiCalendar, FiClock, FiGrid, FiMapPin, FiTag } from "react-icons/fi";
// import { getPublicLeaseConfig } from '@/lib/api';
// import { fetchLeaseListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
// import { supabase } from '@/lib/supabaseClient';
// import { useRouter } from 'next/navigation';
// import { useAuth } from '@/components/AuthProvider';
// import LeadForm from "@/app/LeaseDeals/components/LeadForm";
// import { CarCardGridSkeleton } from "@/app/AllCars/components/CarCards/CarCardSkeleton";
// import { IoIosInformationCircle } from "react-icons/io";

// interface VehicleImage { id: string; imageUrl: string; sortOrder: number }
// interface CarListing { id: any; dealerId?: string; year?: number; make?: string; model?: string; trim?: string; price?: number; monthlyPayment?: number; images?: (string | VehicleImage)[]; photos?: (string | VehicleImage)[]; locationCity?: string | null; locationState?: string | null; locationCountry?: string | null; dealsAvailable?: any; description?: string; disclaimer?: string; dueAtSigning?: number; leaseTermMonths?: number; mileagePerYear?: number; mileage?: number; dealer?: { id: string; name: string; email: string; phone: string }; broker?: { id: string; name: string; email: string; phone: string } }

// type Props = any

// export default function CarCardGridLease({
//     priceRange,
//     currentPage: initialPage = 1,
//     onFilteredCount,
//     onPaginationChange,
//     onPageChange,
//     makes = [],
//     models = [],
//     yearRange = { min: null, max: null },
//     conditions = [],
//     engines = [],
//     bodyTypes = [],
//     mileageRange = null,
//     sortBy = 'Best match',
//     location = null,
// }: Props) {
//     const [carListings, setCarListings] = useState<CarListing[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);
//     const [currentPage, setCurrentPage] = useState(initialPage);
//     const [totalPages, setTotalPages] = useState(1);
//     const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
//     const [showPopup, setShowPopup] = useState(false);
//     const [selectedListingId, setSelectedListingId] = useState<any>(null);
//     const [showLeadForm, setShowLeadForm] = useState(false);
//     const [modalImageIndex, setModalImageIndex] = useState(0);
//     const [thumbStartIndex, setThumbStartIndex] = useState(0);
//     const modalRef = useRef<HTMLDivElement | null>(null);
//     const [touchStartX, setTouchStartX] = useState<number | null>(null);
//     const [touchEndX, setTouchEndX] = useState<number | null>(null);
//     const [publicTelPhone, setPublicTelPhone] = useState<string | null>(null);
//     const router = useRouter();
//     const { user } = useAuth();
//     const FAKE_DEALER_DISPLAY = '(833) 726-1126';
//     const FAKE_DEALER_TEL = '8337261126';

//     // simple image resolver
//     const resolveImage = (c: CarListing) => {
//         const raw = (c.images && c.images.length > 0) ? c.images[0] : (c.photos && c.photos.length > 0 ? c.photos[0] : null);
//         if (!raw) return '/AllCars/carskeletonimage.webp';
//         if (typeof raw === 'string') return raw;
//         return (raw as any).imageUrl || (raw as any).url || '/AllCars/carskeletonimage.webp';
//     };

//     useEffect(() => {
//         let cancelled = false;
//         (async () => {
//             try {
//                 setLoading(true);

//                 // Build filters object from props
//                 const filters: any = {};
//                 if (makes && makes.length > 0) filters.makes = makes;
//                 if (models && models.length > 0) filters.models = models;
//                 if (yearRange?.min !== null && yearRange?.min !== undefined) filters.minYear = yearRange.min;
//                 if (yearRange?.max !== null && yearRange?.max !== undefined) filters.maxYear = yearRange.max;
//                 if (priceRange && priceRange[0] !== undefined) filters.minMonthlyPayment = priceRange[0];
//                 if (priceRange && priceRange[1] !== undefined) filters.maxMonthlyPayment = priceRange[1];

//                 // Ensure we only show Active lease listings (backend supports `status` query param)
//                 filters.status = 'Active';
//                 const resp = await fetchLeaseListingsPaginated(currentPage, 12, filters);
//                 const data = resp?.data || [];
//                 const meta = resp?.meta || {};
//                 if (cancelled) return;
//                 setCarListings(data);
//                 setTotalPages(meta.totalPages || 1);
//                 setLoading(false);
//                 onFilteredCount?.(meta.total || data.length);
//                 onPaginationChange?.({
//                     currentPage,
//                     itemsPerPage: 12,
//                     totalCount: meta.total || data.length,
//                     startIndex: (currentPage - 1) * 12 + 1,
//                     endIndex: Math.min(currentPage * 12, meta.total || data.length)
//                 });
//             } catch (e: any) {
//                 if (!cancelled) {
//                     setError(e?.message || String(e));
//                     setCarListings([]);
//                     setLoading(false);
//                 }
//             }
//         })();
//         return () => { cancelled = true };
//     }, [currentPage, makes, models, yearRange, priceRange]);

//     // Sync currentPage when initialPage prop changes
//     useEffect(() => {
//         if (initialPage !== currentPage) {
//             setCurrentPage(initialPage);
//         }
//     }, [initialPage]);

//     useEffect(() => { (async () => { try { const { data } = await supabase.auth.getSession(); const token = data.session?.access_token; if (!token) return; const favs = await fetchMyFavorites(); setFavoriteIds(new Set(favs.map((f: any) => String(f.listingId)))); } catch (e) { } })(); }, []);

//     useEffect(() => {
//         let mounted = true;
//         (async () => {
//             try {
//                 const resp = await getPublicLeaseConfig();
//                 const raw = resp?.contactNumber ?? resp?.contact_number ?? '';
//                 if (!mounted) return;
//                 const digits = String(raw || '').replace(/\D/g, '');
//                 if (digits) setPublicTelPhone(digits);
//             } catch (err) {
//                 // ignore
//             }
//         })();
//         return () => { mounted = false; };
//     }, []);
//     const toggleFavorite = async (listingId: any, e?: React.MouseEvent) => {
//         e?.stopPropagation();
//         const id = String(listingId);
//         const isFav = favoriteIds.has(id);
//         // optimistic
//         setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.delete(id); else c.add(id); return c });
//         try {
//             const { data } = await supabase.auth.getSession(); if (!data.session) { setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.add(id); else c.delete(id); return c }); router.push('/Auth/login'); return; }
//             if (isFav) await removeFavoriteByListing(id); else await createFavorite(id);
//         } catch (err) { setFavoriteIds(prev => { const c = new Set(prev); if (isFav) c.add(id); else c.delete(id); return c }); }
//     };

//     // close modal helper and escape handler (closes details modal and lead form)
//     const closeModal = () => { setShowPopup(false); setSelectedListingId(null); setShowLeadForm(false); };

//     useEffect(() => {
//         if (!showPopup && !showLeadForm) {
//             document.body.style.overflow = '';
//             return;
//         }
//         const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
//         document.addEventListener('keydown', onKey);
//         document.body.style.overflow = 'hidden';
//         return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
//     }, [showPopup, showLeadForm]);

//     // reset modal image and focus when opening either modal
//     useEffect(() => {
//         if (showPopup || showLeadForm) {
//             setModalImageIndex(0);
//             setThumbStartIndex(0);
//             setTimeout(() => { modalRef.current?.focus?.(); }, 50);
//         }
//     }, [showPopup, showLeadForm, selectedListingId]);

//     const prevImage = () => {
//         if (!galleryImages || galleryImages.length === 0) return;
//         setModalImageIndex((i) => (i <= 0 ? galleryImages.length - 1 : i - 1));
//     };

//     const nextImage = () => {
//         if (!galleryImages || galleryImages.length === 0) return;
//         setModalImageIndex((i) => (i >= galleryImages.length - 1 ? 0 : i + 1));
//     };

//     const handleTouchStart = (e: React.TouchEvent) => { setTouchEndX(null); setTouchStartX(e.targetTouches[0].clientX); };
//     const handleTouchMove = (e: React.TouchEvent) => { setTouchEndX(e.targetTouches[0].clientX); };
//     const handleTouchEnd = () => {
//         if (touchStartX === null || touchEndX === null) return;
//         const delta = touchStartX - touchEndX;
//         const THRESHOLD = 40;
//         if (delta > THRESHOLD) nextImage();
//         else if (delta < -THRESHOLD) prevImage();
//         setTouchStartX(null); setTouchEndX(null);
//     };

//     // derive availability counts per make/model/trim when backend doesn't provide one
//     const availabilityMap: Record<string, number> = {};
//     carListings.forEach((c) => {
//         const key = `${(c.make || '').toString().toLowerCase()}|${(c.model || '').toString().toLowerCase()}|${(c.trim || '').toString().toLowerCase()}`;
//         availabilityMap[key] = (availabilityMap[key] || 0) + 1;
//     });

//     const selectedListing = carListings.find((c) => String(c.id) === String(selectedListingId)) ?? null;

//     const galleryImages = selectedListing ? ((selectedListing.images ?? selectedListing.photos ?? []) as any[])
//         .map(img => typeof img === 'string' ? img : (img as any).imageUrl || (img as any).url)
//         .filter(Boolean) : [];

//     useEffect(() => {
//         if (!galleryImages || galleryImages.length === 0) return;
//         const visibleThumbCount = Math.min(4, galleryImages.length);
//         if (modalImageIndex < thumbStartIndex) {
//             setThumbStartIndex(modalImageIndex);
//         } else if (modalImageIndex >= thumbStartIndex + visibleThumbCount) {
//             setThumbStartIndex(Math.max(0, modalImageIndex - visibleThumbCount + 1));
//         }
//     }, [modalImageIndex, galleryImages, thumbStartIndex]);

//     if (loading) return <CarCardGridSkeleton count={12} />;
//     if (error) return <div className="p-6 text-red-500">{error}</div>;
//     if (!carListings || carListings.length === 0) return <div className="p-6 text-gray-500">No listings available.</div>;

//     const truncateTitle = (c: CarListing) => {
//         const title = `${c.year ? `${c.year} ` : ''}${c.make || ''} ${c.model || ''}`.trim();
//         const MAX = 28;
//         if (!title) return '';
//         return title.length <= MAX ? title : title.slice(0, MAX - 3) + '...';
//     };

//     const truncateDisclaimer = (text?: string, maxLength = 100) => {
//         if (!text) return '';
//         return text.length <= maxLength ? text : text.slice(0, maxLength - 3) + '...';
//     };

//     const formatLocation = (c: CarListing) => {
//         const parts: string[] = [];
//         if (c.locationCity) parts.push(c.locationCity);
//         if (c.locationState) parts.push(c.locationState);
//         if (c.locationCountry) parts.push(c.locationCountry);
//         if (parts.length) return parts.join(', ');
//         return 'Unknown location';
//     };

//     return (
//         <div className="w-full flex flex-col items-start">
//             <style>{`
//                 .car-card-image { aspect-ratio: 16/10; width: 100%; }
//                 @media (max-width: 1279px) { .car-card-image { aspect-ratio: 5/3; } }
//                 .car-grid { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
//                 @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(260px, 1fr)); } }
//                 @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(3, minmax(260px, 1fr)); } }
//                 @media (min-width: 1550px) { .car-grid { grid-template-columns: repeat(4, minmax(260px, 1fr)); } }

//                 /* Modal gallery/thumb styles */
//                 .lease-modal-thumb { flex: 0 0 auto; }
//                 .lease-detail-modal {
//                     border-radius: 24px;
//                     background: #ebe8ef;
//                     max-width: 1160px;
//                 }
//                 .lease-details-panel {
//                     border-radius: 18px;
//                     background: #ebe8ef;
//                     padding: 1.1rem;
//                 }
//                 .lease-details-grid {
//                     grid-template-columns: repeat(2, minmax(0, 1fr));
//                 }
//                 .lease-feature-cell {
//                     display: flex;
//                     align-items: center;
//                     gap: 0.75rem;
//                     min-height: 56px;
//                 }
//                 .lease-feature-icon {
//                     width: 28px;
//                     height: 28px;
//                     border-radius: 9999px;
//                     display: inline-flex;
//                     align-items: center;
//                     justify-content: center;
//                     color: #ffffff;
//                     background: #7a33b8;
//                     border: 1px solid #d6cbe4;
//                     flex: 0 0 28px;
//                 }
//                 .lease-feature-label {
//                     font-size: 0.875rem;
//                     font-weight: 700;
//                     color: #7a33b8;
//                     text-transform: none;
//                     line-height: 1.1;
//                 }
//                 .lease-feature-value {
//                     font-size: 1.4rem;
//                     font-weight: 800;
//                     color: #7a33b8;
//                     line-height: 1;
//                 }
//                 .lease-feature-text {
//                     font-size: 0.95rem;
//                     font-weight: 700;
//                     color: #1f2937;
//                     line-height: 1.05;
//                     word-break: break-word;
//                 }
//                 .lease-feature-row-divider {
//                     border-top: 1px solid #d9d3df;
//                 }
//                 @media (max-width: 640px) {
//                     .lease-modal {
//                         border-radius: 1rem;
//                         width: calc(100% - 32px);
//                         max-width: calc(100% - 32px);
//                         margin: 0 16px;
//                         padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));
//                     }
//                     .lease-detail-modal {
//                         border-radius: 20px;
//                     }
//                     .lease-details-panel {
//                         padding: 1rem;
//                     }
//                     .lease-details-grid {
//                         grid-template-columns: 1fr;
//                     }
//                     .lease-feature-text {
//                         font-size: 0.8rem;
//                     }
//                     .lease-feature-value {
//                         font-size: 1.35rem;
//                     }
//                 }
//             `}</style>

//             <div className="grid gap-6 w-full items-stretch car-grid">
//                 {carListings.map((car) => {
//                     const image = resolveImage(car);

//                     return (
//                         <div
//                             key={car.id}
//                             className="group w-full cursor-pointer"
//                             role="link"
//                             tabIndex={0}
//                             onClick={() => {
//                                 setSelectedListingId(car.id);
//                                 setShowPopup(true);
//                             }}
//                             onKeyDown={(e) => {
//                                 if (e.key === "Enter") {
//                                     setSelectedListingId(car.id);
//                                     setShowPopup(true);
//                                 }
//                             }}
//                         >
//                             <div className="relative bg-white border border-[#D8CFDB]/40 rounded-[10px] overflow-hidden h-full flex flex-col p-4 shadow-lg">

//                                 {/* CALL ICON BUTTON (Moved to top right) */}
//                                 <a
//                                     href={`tel:${publicTelPhone || FAKE_DEALER_TEL}`}
//                                     onClick={(e) => e.stopPropagation()}
//                                     aria-label="Call a representative"
//                                     className="absolute top-3 right-3 h-[40px] w-[40px] shrink-0 rounded-full border-2 border-[#7B00B7] flex items-center justify-center text-white bg-[#7B00B7] hover:opacity-90 transition-all duration-200 z-10"
//                                 >
//                                     <FaPhone className="h-4 w-4" />
//                                 </a>

//                                 {/* YEAR */}
//                                 <div className="text-center text-md font-bold text-[#7B00B7] leading-none">
//                                     {car.year || "2026"} {car.make}
//                                 </div>

//                                 {/* TITLE */}
//                                 <h2 className="mt-3 text-center text-lg leading-[10px] font-extrabold text-[#2D2D2D]">
//                                     {car.model} {car.trim}
//                                 </h2>

//                                 {/* SUBTITLE */}
//                                 {/* <p className="mt-2 text-center text-md text-[#4D4D4D] font-medium">
//                                     {car.trim || "Lorem Ipsum is simply dummy"}
//                                 </p> */}

//                                 {/* IMAGE */}
//                                 <div className="relative w-full h-[240px] my-5">
//                                     <Image
//                                         src={image}
//                                         alt={`${car.make} ${car.model}`}
//                                         fill
//                                         className="object-contain"
//                                     />
//                                 </div>

//                                 {/* PRICE ROW */}
//                                 <div className="mt-3 grid grid-cols-3 items-center text-center">

//                                     {/* MONTHLY */}
//                                     <div>
//                                         <div className="text-lg font-semibold text-[#7B00B7] leading-none">
//                                             $
//                                             {car.monthlyPayment
//                                                 ? new Intl.NumberFormat("en-US").format(
//                                                     Math.round(car.monthlyPayment)
//                                                 )
//                                                 : "239"}
//                                         </div>

//                                         <div className="mt-1 text-sm text-[#3E3E3E] font-medium">
//                                             per month
//                                         </div>
//                                     </div>

//                                     {/* TERM */}
//                                     <div className="border-x border-[#CFC3D1]">
//                                         <div className="text-lg font-semibold text-[#7B00B7] leading-none">
//                                             {car.leaseTermMonths || "36"}
//                                         </div>

//                                         <div className="mt-1 text-sm text-[#3E3E3E] font-medium">
//                                             months
//                                         </div>
//                                     </div>

//                                     {/* DOWN */}
//                                     <div>
//                                         <div className="text-lg font-semibold text-[#7B00B7] leading-none">
//                                             $
//                                             {car.dueAtSigning
//                                                 ? new Intl.NumberFormat("en-US").format(
//                                                     Math.round(car.dueAtSigning)
//                                                 )
//                                                 : "0"}
//                                         </div>

//                                         <div className="mt-1 text-sm text-[#3E3E3E] font-medium">
//                                             down
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* INFO BOX */}
//                                 <div className="mt-3 bg-[#E9D3FE]/50 rounded-[14px] px-2 py-2 flex items-center gap-3 min-h-[3.5rem]">
//                                     {/* <IoIosInformationCircle className="text-[#7B00B7] w-5 h-5 mt-[3px] shrink-0" /> */}

//                                     <p className="text-[15px] text-[#666666] font-medium line-clamp-2 leading-snug">
//                                         {car.disclaimer && car.disclaimer.trim()
//                                             ? truncateDisclaimer(car.disclaimer)
//                                             : `Advertised term ${car.leaseTermMonths || 36} mo with ${car.mileagePerYear ? new Intl.NumberFormat('en-US').format(car.mileagePerYear) : '10,000'} mi/yr. $${car.dueAtSigning ? new Intl.NumberFormat('en-US').format(Math.round(car.dueAtSigning)) : '3,000'} due at signing. After fees, excl. shipping.`
//                                         }
//                                     </p>
//                                 </div>

//                                 {/* BUTTONS */}
//                                 <div className="mt-3 flex flex-row gap-3">
//                                     {/* RESERVE BUTTON */}
//                                     <button
//                                         type="button"
//                                         onClick={(e) => {
//                                             e.stopPropagation();
//                                             try {
//                                                 sessionStorage.setItem("checkoutListing", JSON.stringify(car));
//                                             } catch (err) { }
//                                             router.push("/LeaseDeals/Checkout");
//                                         }}
//                                         className="cursor-pointer h-[45px] flex-1 rounded-full bg-[#7B00B7] text-white hover:bg-transparent hover:text-[#7B00B7] border-2 border-[#7B00B7] text-[15px] font-medium hover:opacity-90 transition-all duration-200"
//                                     >
//                                         Reserve This Deal
//                                     </button>

//                                     {/* CHECK AVAILABILITY BUTTON */}
//                                     <button
//                                         type="button"
//                                         onClick={(e) => {
//                                             e.stopPropagation();
//                                             setSelectedListingId(car.id);
//                                             setShowPopup(false);
//                                             setShowLeadForm(true);
//                                         }}
//                                         className="cursor-pointer h-[45px] flex-1 rounded-full border-2 border-[#7B00B7] flex items-center justify-center text-[#7B00B7] text-[15px] font-medium bg-transparent hover:bg-[#7B00B7] hover:text-white transition-all duration-200 text-center px-2"
//                                     >
//                                         Check Availability
//                                     </button>
//                                 </div>
//                             </div>
//                         </div>
//                     );
//                 })}
//             </div>

//             <div className="flex gap-2 mt-10 w-full justify-center">
//                 {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
//                     <button key={page} onClick={() => { setCurrentPage(page); onPageChange?.(page); }} className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${currentPage === page ? "bg-[#7800B0] text-white" : "hover:bg-[#7800B0]/10"}`}>
//                         {String(page).padStart(2, "0")}
//                     </button>
//                 ))}
//             </div>

//             {showPopup && selectedListing && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center">
//                     <div className="fixed inset-0 bg-black/50" onClick={closeModal} />
//                     <div
//                         ref={modalRef}
//                         tabIndex={-1}
//                         role="dialog"
//                         aria-modal="true"
//                         aria-labelledby={`lease-modal-title-${selectedListing.id}`}
//                         onClick={(e) => e.stopPropagation()}
//                         className="lease-modal lease-detail-modal relative w-full max-h-[94vh] overflow-auto shadow-2xl p-1.5 sm:p-2.5 lg:p-3 mx-1 sm:mx-2 transform transition-all duration-200"
//                     >
//                         <button
//                             onClick={closeModal}
//                             aria-label="Close"
//                             className="absolute right-4 top-3 z-10 h-9 w-9 rounded-full border border-[#cfc6da] bg-white/90 text-[#5f5a67] text-2xl leading-none hover:text-gray-900"
//                         >
//                             &times;
//                         </button>

//                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-start">
//                             <div className="pr-0 lg:pr-1">
//                                 <div
//                                     className="w-full aspect-4/3 sm:aspect-16/10 relative overflow-hidden "
//                                     onTouchStart={handleTouchStart}
//                                     onTouchMove={handleTouchMove}
//                                     onTouchEnd={handleTouchEnd}
//                                 >
//                                     <Image src={galleryImages[modalImageIndex] ?? resolveImage(selectedListing)} alt={`${selectedListing.make} ${selectedListing.model}`} fill className="object-contain rounded-3xl" />
//                                 </div>

//                                 {galleryImages && galleryImages.length > 1 && (() => {
//                                     const visibleThumbCount = Math.min(4, galleryImages.length);
//                                     const visibleThumbs = galleryImages.slice(thumbStartIndex, thumbStartIndex + visibleThumbCount);
//                                     const canGoPrev = thumbStartIndex > 0;
//                                     const canGoNext = thumbStartIndex + visibleThumbCount < galleryImages.length;

//                                     return (
//                                         <div className="mt-3 flex items-center gap-2 pb-1">
//                                             <button
//                                                 type="button"
//                                                 aria-label="Previous images"
//                                                 onClick={() => {
//                                                     if (!canGoPrev) return;
//                                                     setThumbStartIndex((i) => Math.max(0, i - 1));
//                                                     setModalImageIndex((i) => Math.max(0, i - 1));
//                                                 }}
//                                                 disabled={!canGoPrev}
//                                                 className="h-10 w-10 shrink-0 rounded-full border border-[#d5cfdf] bg-white text-[#7a33b8] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4ecfb]"
//                                             >
//                                                 ‹
//                                             </button>

//                                             <div className="flex min-w-0 gap-2 overflow-hidden">
//                                                 {visibleThumbs.map((g: string, idx: number) => {
//                                                     const actualIndex = thumbStartIndex + idx;
//                                                     return (
//                                                         <button key={String(g) + actualIndex} onClick={() => setModalImageIndex(actualIndex)} className={`lease-modal-thumb rounded-lg overflow-hidden border transition-all ${modalImageIndex === actualIndex ? 'ring-2 ring-[#7a33b8] border-[#7a33b8]' : 'border-[#d5cfdf] opacity-70 hover:opacity-100'}`}>
//                                                             <img src={g} alt={`thumb-${actualIndex}`} className="w-18 h-12 sm:w-[92px] sm:h-16 object-cover" />
//                                                         </button>
//                                                     );
//                                                 })}
//                                             </div>

//                                             <button
//                                                 type="button"
//                                                 aria-label="Next images"
//                                                 onClick={() => {
//                                                     if (!canGoNext) return;
//                                                     setThumbStartIndex((i) => Math.min(galleryImages.length - visibleThumbCount, i + 1));
//                                                     setModalImageIndex((i) => Math.min(galleryImages.length - 1, i + 1));
//                                                 }}
//                                                 disabled={!canGoNext}
//                                                 className="h-10 w-10 shrink-0 rounded-full border border-[#d5cfdf] bg-white text-[#7a33b8] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4ecfb]"
//                                             >
//                                                 ›
//                                             </button>
//                                         </div>
//                                     );
//                                 })()}
//                             </div>

//                             <div className="lease-details-panel">
//                                 <div className="pr-8">
//                                     <h3 id={`lease-modal-title-${selectedListing.id}`} className="text-lg sm:text-xl leading-tight font-extrabold text-[#111111]">
//                                         {selectedListing.year ? `${selectedListing.year} ` : ''}{selectedListing.make} {selectedListing.model}{selectedListing.trim ? ` ${selectedListing.trim}` : ''}
//                                     </h3>
//                                 </div>

//                                 <div className="mt-2">
//                                     <div className="lease-feature-value">
//                                         {selectedListing.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(selectedListing.monthlyPayment))) : (selectedListing.price ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.price)) : '-')}
//                                     </div>
//                                 </div>

//                                 <div className="mt-4 text-xl font-bold text-[#262329] leading-none">Features</div>

//                                 <div className="mt-4 lease-feature-row-divider" />

//                                 <div className="grid lease-details-grid gap-x-6 gap-y-0">
//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiTag size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Make</div>
//                                             <div className="lease-feature-text">{selectedListing.make ?? '-'}</div>
//                                         </div>
//                                     </div>
//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiGrid size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Model</div>
//                                             <div className="lease-feature-text">{selectedListing.model ?? '-'}</div>
//                                         </div>
//                                     </div>

//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiCalendar size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Year</div>
//                                             <div className="lease-feature-text">{selectedListing.year ?? '-'}</div>
//                                         </div>
//                                     </div>
//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiTag size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">trim</div>
//                                             <div className="lease-feature-text">{selectedListing.trim ?? '-'}</div>
//                                         </div>
//                                     </div>

//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiTag size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Due Signing</div>
//                                             <div className="lease-feature-text">{selectedListing.dueAtSigning ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.dueAtSigning)) : '-'}</div>
//                                         </div>
//                                     </div>
//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiClock size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">lease trem</div>
//                                             <div className="lease-feature-text">{selectedListing.leaseTermMonths ?? '-'} months</div>
//                                         </div>
//                                     </div>

//                                     <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiActivity size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Mileage Year</div>
//                                             <div className="lease-feature-text">{selectedListing.mileagePerYear ?? '-'}</div>
//                                         </div>
//                                     </div>
//                                     {/* <div className="lease-feature-cell lease-feature-row-divider">
//                                         <span className="lease-feature-icon"><FiGrid size={14} /></span>
//                                         <div>
//                                             <div className="lease-feature-label">Description</div>
//                                             <div className="lease-feature-text">{selectedListing.description?.trim() ? selectedListing.description : 'No description available'}</div>
//                                         </div>
//                                     </div> */}
//                                 </div>

//                                 {selectedListing.disclaimer?.trim() && (
//                                     <div className="mt-4 rounded-2xl border border-[#d9d3df] bg-white/65 px-4 py-3">
//                                         <div className="text-sm font-bold text-[#7a33b8]">Disclaimer:</div>
//                                         <div className="mt-1 text-sm text-[#4f4a57] leading-6">
//                                             {selectedListing.disclaimer}
//                                         </div>
//                                         <div className="text-sm font-bold text-[#7a33b8]">Disclaimer:</div>
//                                         <div className="mt-1 text-sm text-[#4f4a57] leading-6">
//                                             {selectedListing.description?.trim() ? selectedListing.description : 'No description available'}
//                                         </div>
//                                     </div>
//                                 )}

//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {showLeadForm && selectedListing && (
//                 <LeadForm listingId={String(selectedListing.id)} dealerId={(selectedListing as any).dealer?.id || (selectedListing as any).dealerId} brokerId={(selectedListing as any).broker?.id || (selectedListing as any).brokerId} onClose={() => setShowLeadForm(false)} />
//             )}
//         </div>
//     );
// }

"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { FaHeart, FaPhone } from "react-icons/fa";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { FiActivity, FiCalendar, FiClock, FiGrid, FiMapPin, FiTag, FiFileText } from "react-icons/fi";
import { getPublicLeaseConfig } from '@/lib/api';
import { fetchLeaseListingsPaginated, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LeadForm from "@/app/LeaseDeals/components/LeadForm";
import { CarCardGridSkeleton } from "@/app/AllCars/components/CarCards/CarCardSkeleton";
import { IoIosInformationCircle } from "react-icons/io";
import { PiPhoneCallFill } from "react-icons/pi";
import { IoWallet } from "react-icons/io5";
import { FaCalendarAlt } from "react-icons/fa";
import { HiDocumentText } from "react-icons/hi2";

interface VehicleImage { id: string; imageUrl: string; sortOrder: number }
interface CarListing { id: any; dealerId?: string; year?: number; make?: string; model?: string; trim?: string; vehicleType?: string; price?: number; monthlyPayment?: number; images?: (string | VehicleImage)[]; photos?: (string | VehicleImage)[]; locationCity?: string | null; locationState?: string | null; locationCountry?: string | null; dealsAvailable?: any; description?: string; disclaimer?: string; dueAtSigning?: number; leaseTermMonths?: number; mileagePerYear?: number; currentMiles?: number; mileage?: number; dealer?: { id: string; name: string; email: string; phone: string }; broker?: { id: string; name: string; email: string; phone: string } }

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
    maxDueAtSigning = null,
    mileagePerYear = null,
    maxMileagePerYear = null,
    minLeaseTermMonths = null,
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
    const [thumbStartIndex, setThumbStartIndex] = useState(0);
    const modalRef = useRef<HTMLDivElement | null>(null);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [touchEndX, setTouchEndX] = useState<number | null>(null);
    const [publicTelPhone, setPublicTelPhone] = useState<string | null>(null);
    const [publicDisclaimer, setPublicDisclaimer] = useState("");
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

    const normalizeVehicleType = (vehicleType?: string | null) => {
        const value = String(vehicleType ?? '').trim().toLowerCase();
        if (!value) return '';
        if (value === 'new') return 'New';
        if (value === 'demoloaner' || value === 'demo_loaner' || value === 'demo/loaner' || value === 'demo loaner') {
            return 'Demo/Loaner';
        }
        return '';
    };

    const readVehicleType = (listing: any) => {
        return listing?.vehicleType ?? listing?.vehicle_type ?? listing?.vehicletype ?? '';
    };

    const formatVehicleType = (vehicleType?: string | null) => normalizeVehicleType(vehicleType);

    const hasLeaseDetailFilters = [
        maxDueAtSigning,
        mileagePerYear,
        maxMileagePerYear,
        minLeaseTermMonths,
    ].some((value) => value !== null && value !== undefined);

    const matchesLeaseDetailFilters = (listing: CarListing) => {
        const dueAtSigning = Number(listing.dueAtSigning);
        const annualMileage = Number(listing.mileagePerYear);
        const leaseTermMonths = Number(listing.leaseTermMonths);

        if (maxDueAtSigning !== null && maxDueAtSigning !== undefined && (!Number.isFinite(dueAtSigning) || dueAtSigning > Number(maxDueAtSigning))) return false;
        if (mileagePerYear !== null && mileagePerYear !== undefined && (!Number.isFinite(annualMileage) || annualMileage !== Number(mileagePerYear))) return false;
        if (maxMileagePerYear !== null && maxMileagePerYear !== undefined && (!Number.isFinite(annualMileage) || annualMileage > Number(maxMileagePerYear))) return false;
        if (minLeaseTermMonths !== null && minLeaseTermMonths !== undefined && (!Number.isFinite(leaseTermMonths) || leaseTermMonths < Number(minLeaseTermMonths))) return false;
        return true;
    };

    const parsePaymentAmount = (value: unknown) => {
        const amount = typeof value === 'string' ? Number(value.replace(/[^0-9.-]/g, '')) : Number(value);
        return Number.isFinite(amount) ? amount : Number.POSITIVE_INFINITY;
    };

    const getMonthlyPaymentValue = (listing: CarListing) => {
        const monthlyPayment = parsePaymentAmount(listing.monthlyPayment);
        if (monthlyPayment !== Number.POSITIVE_INFINITY) return monthlyPayment;

        return parsePaymentAmount(listing.price);
    };

    const shouldSortByMonthlyPayment = sortBy === 'Lowest price' || sortBy === 'Price: Low to High';
    const requiresClientPagination = hasLeaseDetailFilters || shouldSortByMonthlyPayment;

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
                if (maxDueAtSigning !== null && maxDueAtSigning !== undefined) filters.maxDueAtSigning = maxDueAtSigning;
                if (mileagePerYear !== null && mileagePerYear !== undefined) filters.mileagePerYear = mileagePerYear;
                if (maxMileagePerYear !== null && maxMileagePerYear !== undefined) filters.maxMileagePerYear = maxMileagePerYear;
                if (minLeaseTermMonths !== null && minLeaseTermMonths !== undefined) filters.minLeaseTermMonths = minLeaseTermMonths;

                // Ensure we only show Active lease listings (backend supports `status` query param)
                filters.status = 'Active';
                const resp = await fetchLeaseListingsPaginated(requiresClientPagination ? 1 : currentPage, requiresClientPagination ? 10000 : 12, filters);
                let data = (resp?.data || []).map((listing: any) => {
                    const rawVehicleType = readVehicleType(listing);
                    const normalizedVehicleType = normalizeVehicleType(rawVehicleType);
                    return {
                        ...listing,
                        vehicleType: normalizedVehicleType || rawVehicleType || null,
                    };
                });
                const meta = resp?.meta || {};
                const total = hasLeaseDetailFilters ? data.filter(matchesLeaseDetailFilters).length : meta.total || data.length;
                if (hasLeaseDetailFilters) {
                    data = data.filter(matchesLeaseDetailFilters);
                }
                if (shouldSortByMonthlyPayment) {
                    data = [...data].sort((a, b) => getMonthlyPaymentValue(a) - getMonthlyPaymentValue(b));
                }
                if (requiresClientPagination) {
                    data = data.slice((currentPage - 1) * 12, currentPage * 12);
                }
                if (cancelled) return;
                setCarListings(data);
                setTotalPages(requiresClientPagination ? Math.max(1, Math.ceil(total / 12)) : meta.totalPages || 1);
                setLoading(false);
                onFilteredCount?.(total);
                onPaginationChange?.({
                    currentPage,
                    itemsPerPage: 12,
                    totalCount: total,
                    startIndex: (currentPage - 1) * 12 + 1,
                    endIndex: Math.min(currentPage * 12, total)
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
    }, [currentPage, makes, models, yearRange, priceRange, maxDueAtSigning, mileagePerYear, maxMileagePerYear, minLeaseTermMonths, sortBy]);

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
                setPublicDisclaimer(String(resp?.disclaimer || ''));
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
            setThumbStartIndex(0);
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

    // derive availability counts per make/model/trim when backend doesn't provide one
    const availabilityMap: Record<string, number> = {};
    carListings.forEach((c) => {
        const key = `${(c.make || '').toString().toLowerCase()}|${(c.model || '').toString().toLowerCase()}|${(c.trim || '').toString().toLowerCase()}`;
        availabilityMap[key] = (availabilityMap[key] || 0) + 1;
    });

    const selectedListing = carListings.find((c) => String(c.id) === String(selectedListingId)) ?? null;

    const galleryImages = selectedListing ? ((selectedListing.images ?? selectedListing.photos ?? []) as any[])
        .map(img => typeof img === 'string' ? img : (img as any).imageUrl || (img as any).url)
        .filter(Boolean) : [];

    useEffect(() => {
        if (!galleryImages || galleryImages.length === 0) return;
        const visibleThumbCount = Math.min(4, galleryImages.length);
        if (modalImageIndex < thumbStartIndex) {
            setThumbStartIndex(modalImageIndex);
        } else if (modalImageIndex >= thumbStartIndex + visibleThumbCount) {
            setThumbStartIndex(Math.max(0, modalImageIndex - visibleThumbCount + 1));
        }
    }, [modalImageIndex, galleryImages, thumbStartIndex]);

    if (loading) return <CarCardGridSkeleton count={12} />;
    if (error) return <div className="p-6 text-red-500">{error}</div>;
    if (!carListings || carListings.length === 0) return <div className="p-6 text-gray-500">No listings available.</div>;

    const truncateTitle = (c: CarListing) => {
        const title = `${c.year ? `${c.year} ` : ''}${c.make || ''} ${c.model || ''}`.trim();
        const MAX = 28;
        if (!title) return '';
        return title.length <= MAX ? title : title.slice(0, MAX - 3) + '...';
    };

    const truncateDisclaimer = (text?: string, maxLength = 90) => {
        if (!text) return '';
        return text.length <= maxLength ? text : text.slice(0, maxLength - 3) + '...';
    };

    const formatLocation = (c: CarListing) => {
        const parts: string[] = [];
        if (c.locationCity) parts.push(c.locationCity);
        if (c.locationState) parts.push(c.locationState);
        if (c.locationCountry) parts.push(c.locationCountry);
        if (parts.length) return parts.join(', ');
        return 'Unknown location';
    };

    return (
        <div className="w-full flex flex-col items-start">
            <style>{`
                .car-grid { grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); }
                @media (min-width: 640px) { .car-grid { grid-template-columns: repeat(2, minmax(360px, 1fr)); } }
                @media (min-width: 1280px) { .car-grid { grid-template-columns: repeat(3, minmax(360px, 1fr)); } }
                @media (min-width: 1550px) { .car-grid { grid-template-columns: repeat(4, minmax(360px, 1fr)); } }

                /* Modal gallery/thumb styles */
                .lease-modal-thumb { flex: 0 0 auto; }
                .lease-detail-modal {
                    border-radius: 24px;
                    background: #ebe8ef;
                    max-width: 1160px;
                }
                .lease-details-panel {
                    border-radius: 18px;
                    background: #ebe8ef;
                    padding: 1.1rem;
                }
                .lease-details-grid {
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }
                .lease-feature-cell {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    min-height: 56px;
                }
                .lease-feature-icon {
                    width: 28px;
                    height: 28px;
                    border-radius: 9999px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    color: #ffffff;
                    background: #7a33b8;
                    border: 1px solid #d6cbe4;
                    flex: 0 0 28px;
                }
                .lease-feature-label {
                    font-size: 0.875rem;
                    font-weight: 700;
                    color: #7a33b8;
                    text-transform: none;
                    line-height: 1.1;
                }
                .lease-feature-value {
                    font-size: 1.4rem;
                    font-weight: 800;
                    color: #7a33b8;
                    line-height: 1;
                }
                .lease-feature-text {
                    font-size: 0.95rem;
                    font-weight: 700;
                    color: #1f2937;
                    line-height: 1.05;
                    word-break: break-word;
                }
                .lease-feature-row-divider {
                    border-top: 1px solid #d9d3df;
                }
                @media (max-width: 640px) {
                    .lease-modal {
                        border-radius: 1rem;
                        width: calc(100% - 32px);
                        max-width: calc(100% - 32px);
                        margin: 0 16px;
                        padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));
                    }
                    .lease-detail-modal {
                        border-radius: 20px;
                    }
                    .lease-details-panel {
                        padding: 1rem;
                    }
                    .lease-details-grid {
                        grid-template-columns: 1fr;
                    }
                    .lease-feature-text {
                        font-size: 0.8rem;
                    }
                    .lease-feature-value {
                        font-size: 1.35rem;
                    }
                }
            `}</style>

            <div className="grid gap-6 w-full items-stretch car-grid">
                {carListings.map((car) => {
                    const image = resolveImage(car);

                    return (
                        <div
                            key={car.id}
                            className="group w-full"
                        >
                            <div className="relative bg-white rounded-[20px] overflow-hidden h-full flex flex-col shadow-lg p-4">
                                
                                {/* Header with purple background */}
                                <div className="relative bg-[#F3E5F5]/50 min-h-[200px] overflow-hidden rounded-xl">
                                    
                                    
                                    {/* Phone button */}
                                    <a
                                        href={`tel:${publicTelPhone || FAKE_DEALER_TEL}`}
                                        onClick={(e) => e.stopPropagation()}
                                        aria-label="Call a representative"
                                        className="absolute top-2 right-2 h-[44px] w-[44px] shrink-0 rounded-full flex items-center justify-center text-white bg-[#7B00B7] hover:opacity-90 transition-all duration-200 z-10 shadow-md"
                                    >
                                        <PiPhoneCallFill className="h-7 w-7" />
                                    </a>

                                    {/* Vehicle Type badge */}
                                    {formatVehicleType(car.vehicleType) && (
                                        <div className="absolute top-2 left-2 z-10 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#7B00B7] shadow-md">
                                            {formatVehicleType(car.vehicleType)}
                                        </div>
                                    )}

                                    {/* Vehicle Image */}
                                    <div className="relative w-full h-[260px] flex items-center justify-center p-4">
                                        <Image
                                            src={image}
                                            alt={`${car.make} ${car.model}`}
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className=" flex flex-col flex-grow mt-3">
                                    {/* Title and annual mileage */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="text-[15px] text-black font-medium">
                                                {car.year || "2025"} {car.make}
                                            </div>
                                            <h2 className="text-[20px] font-bold text-black leading-tight">
                                                {car.model && `${car.model}`} <br /> <span className="text-[16px] font-medium">{car.trim}</span>
                                            </h2>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="text-[12px] font-medium text-[#666666]">
                                                Mileage per year
                                            </div>
                                            <div className="text-[16px] font-bold text-black">
                                                {car.mileagePerYear != null
                                                    ? `${new Intl.NumberFormat("en-US").format(car.mileagePerYear)} mi`
                                                    : "—"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pricing Grid */}
                                    <div className="grid grid-cols-3 gap-3 mt-6 border border-gray-200 rounded-xl p-2">
                                        {/* Monthly Payment */}
                                        <div className="flex flex-col items-center text-center">
                                            <div className="w-9 h-9 rounded-xl bg-[#F3E5F5] flex items-center justify-center mb-2">
                                                <HiDocumentText className="text-[#7B00B7] w-6 h-6" />
                                            </div>
                                            <div className="text-[18px] font-bold text-[#7B00B7] leading-none">
                                                $
                                                {car.monthlyPayment
                                                    ? new Intl.NumberFormat("en-US").format(
                                                        Math.round(car.monthlyPayment)
                                                    )
                                                    : "2000"}
                                            </div>
                                            <div className="mt-1 text-[13px] text-[#666666] font-medium">
                                                Per month
                                            </div>
                                        </div>

                                        {/* Term */}
                                        <div className="flex flex-col items-center text-center border-x border-[#E0E0E0]">
                                            <div className="w-9 h-9 rounded-xl rounded-full bg-[#F3E5F5] flex items-center justify-center mb-2">
                                                <FaCalendarAlt className="text-[#7B00B7] w-6 h-6" />
                                            </div>
                                            <div className="text-[18px] font-bold text-[#7B00B7] leading-none">
                                                {car.leaseTermMonths || "04"}
                                            </div>
                                            <div className="mt-1 text-[13px] text-[#666666] font-medium">
                                                Months
                                            </div>
                                        </div>

                                        {/* Down Payment */}
                                        <div className="flex flex-col items-center text-center">
                                            <div className="w-9 h-9 rounded-xl rounded-full bg-[#F3E5F5] flex items-center justify-center mb-2">
                                                <IoWallet className="text-[#7B00B7] w-6 h-6" />
                                            </div>
                                            <div className="text-[18px] font-bold text-[#7B00B7] leading-none">
                                                $
                                                {car.dueAtSigning
                                                    ? new Intl.NumberFormat("en-US").format(
                                                        Math.round(car.dueAtSigning)
                                                    )
                                                    : "2000"}
                                            </div>
                                            <div className="mt-1 text-[13px] text-[#666666] font-medium">
                                                Down
                                            </div>
                                        </div>
                                    </div>

                                    {/* Disclaimer Box */}
                                    <div className="mt-5 bg-[#F3E5F5]/90 rounded-[16px] min-h-[60px] px-4 py-3">
                                        <p className="text-[12px] text-gray-500 font-medium leading-snug whitespace-pre-line">
                                            {publicDisclaimer.trim() || car.disclaimer?.trim() || "No disclaimer available"} {car.description?.trim() || null}
                                        </p>
                                    </div>

                                    {/* Buttons */}
                                    <div className="mt-5 flex gap-3">
                                        {/* Reserve This Deal */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                try {
                                                    sessionStorage.setItem("checkoutListing", JSON.stringify(car));
                                                } catch (err) { }
                                                router.push("/LeaseDeals/Checkout");
                                            }}
                                            className="flex-1 h-[48px] rounded-full bg-[#7B00B7] text-white text-[15px] font-semibold hover:bg-[#6A00A3] transition-all duration-200 shadow-md"
                                        >
                                            Reserve This Deal
                                        </button>

                                        {/* Check Availability */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedListingId(car.id);
                                                setShowPopup(false);
                                                setShowLeadForm(true);
                                            }}
                                            className="flex-1 h-[48px] rounded-full border-2 border-[#7B00B7] text-[#7B00B7] text-[15px] font-semibold bg-white hover:bg-[#7B00B7] hover:text-white transition-colors duration-300"
                                        >
                                            Check Availability
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedListingId(car.id);
                                            setShowPopup(true);
                                        }}
                                        className="mt-3 text-md font-bold text-black hover:text-[#7B00B7] leading-snug text-center underline transition-colors duration-300"
                                    >
                                        View More Details
                                    </button>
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
                        className="lease-modal lease-detail-modal relative w-full max-h-[94vh] overflow-auto shadow-2xl p-1.5 sm:p-2.5 lg:p-3 mx-1 sm:mx-2 transform transition-all duration-200"
                    >
                        <button
                            onClick={closeModal}
                            aria-label="Close"
                            className="absolute right-4 top-3 z-10 h-9 w-9 rounded-full border border-[#cfc6da] bg-white/90 text-[#5f5a67] text-2xl leading-none hover:text-gray-900"
                        >
                            &times;
                        </button>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-start">
                            <div className="pr-0 lg:pr-1">
                                <div
                                    className="w-full aspect-4/3 sm:aspect-16/10 relative overflow-hidden "
                                    onTouchStart={handleTouchStart}
                                    onTouchMove={handleTouchMove}
                                    onTouchEnd={handleTouchEnd}
                                >
                                    <Image src={galleryImages[modalImageIndex] ?? resolveImage(selectedListing)} alt={`${selectedListing.make} ${selectedListing.model}`} fill className="object-contain rounded-3xl" />
                                </div>

                                {galleryImages && galleryImages.length > 1 && (() => {
                                    const visibleThumbCount = Math.min(4, galleryImages.length);
                                    const visibleThumbs = galleryImages.slice(thumbStartIndex, thumbStartIndex + visibleThumbCount);
                                    const canGoPrev = thumbStartIndex > 0;
                                    const canGoNext = thumbStartIndex + visibleThumbCount < galleryImages.length;

                                    return (
                                        <div className="mt-3 flex items-center gap-2 pb-1">
                                            <button
                                                type="button"
                                                aria-label="Previous images"
                                                onClick={() => {
                                                    if (!canGoPrev) return;
                                                    setThumbStartIndex((i) => Math.max(0, i - 1));
                                                    setModalImageIndex((i) => Math.max(0, i - 1));
                                                }}
                                                disabled={!canGoPrev}
                                                className="h-10 w-10 shrink-0 rounded-full border border-[#d5cfdf] bg-white text-[#7a33b8] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4ecfb]"
                                            >
                                                ‹
                                            </button>

                                            <div className="flex min-w-0 gap-2 overflow-hidden">
                                                {visibleThumbs.map((g: string, idx: number) => {
                                                    const actualIndex = thumbStartIndex + idx;
                                                    return (
                                                        <button key={String(g) + actualIndex} onClick={() => setModalImageIndex(actualIndex)} className={`lease-modal-thumb rounded-lg overflow-hidden border transition-all ${modalImageIndex === actualIndex ? 'ring-2 ring-[#7a33b8] border-[#7a33b8]' : 'border-[#d5cfdf] opacity-70 hover:opacity-100'}`}>
                                                            <img src={g} alt={`thumb-${actualIndex}`} className="w-18 h-12 sm:w-[92px] sm:h-16 object-cover" />
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button
                                                type="button"
                                                aria-label="Next images"
                                                onClick={() => {
                                                    if (!canGoNext) return;
                                                    setThumbStartIndex((i) => Math.min(galleryImages.length - visibleThumbCount, i + 1));
                                                    setModalImageIndex((i) => Math.min(galleryImages.length - 1, i + 1));
                                                }}
                                                disabled={!canGoNext}
                                                className="h-10 w-10 shrink-0 rounded-full border border-[#d5cfdf] bg-white text-[#7a33b8] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4ecfb]"
                                            >
                                                ›
                                            </button>
                                        </div>
                                    );
                                })()}
                            </div>

                            <div className="lease-details-panel">
                                <div className="pr-8">
                                    <h3 id={`lease-modal-title-${selectedListing.id}`} className="text-lg sm:text-xl leading-tight font-extrabold text-[#111111]">
                                       {selectedListing.year ? `${selectedListing.year} ` : ''} {selectedListing.make}
                                    </h3>
                                    <h3 id={`lease-modal-title-${selectedListing.id}`} className="text-md sm:text-lg leading-tight font-extrabold text-[#111111]">
                                       {selectedListing.model}{selectedListing.trim ? ` ${selectedListing.trim}` : ''}
                                    </h3>
                                </div>

                                <div className="mt-2">
                                    <div className="lease-feature-value">
                                        {selectedListing.monthlyPayment ? ('$' + new Intl.NumberFormat('en-US').format(Math.round(selectedListing.monthlyPayment))) : (selectedListing.price ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.price)) : '-')}
                                    </div>
                                </div>

                                <div className="mt-4 text-xl font-bold text-[#262329] leading-none">Features</div>

                                <div className="mt-4 lease-feature-row-divider" />

                                <div className="grid lease-details-grid gap-x-6 gap-y-0">
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiTag size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Vehicle Type</div>
                                            <div className="lease-feature-text">{formatVehicleType(selectedListing.vehicleType) || '-'}</div>
                                        </div>
                                    </div>
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiTag size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Make</div>
                                            <div className="lease-feature-text">{selectedListing.make ?? '-'}</div>
                                        </div>
                                    </div>
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiGrid size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Model</div>
                                            <div className="lease-feature-text">{selectedListing.year ?? '-'} {selectedListing.model ?? '-'}</div>
                                        </div>
                                    </div>

                                    {/* <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiCalendar size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Year</div>
                                            <div className="lease-feature-text">{selectedListing.year ?? '-'}</div>
                                        </div>
                                    </div> */}
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiTag size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">trim</div>
                                            <div className="lease-feature-text">{selectedListing.trim ?? '-'}</div>
                                        </div>
                                    </div>

                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiTag size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Due Signing</div>
                                            <div className="lease-feature-text">{selectedListing.dueAtSigning ? ('$' + new Intl.NumberFormat('en-US').format(selectedListing.dueAtSigning)) : '-'}</div>
                                        </div>
                                    </div>
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiClock size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">lease term</div>
                                            <div className="lease-feature-text">{selectedListing.leaseTermMonths ?? '-'} months</div>
                                        </div>
                                    </div>

                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiActivity size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Mileage Year</div>
                                            <div className="lease-feature-text">{selectedListing.mileagePerYear ?? '-'}</div>
                                        </div>
                                    </div>
                                    <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiActivity size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Current Mileage</div>
                                            <div className="lease-feature-text">
                                                {selectedListing.currentMiles != null
                                                    ? new Intl.NumberFormat('en-US').format(selectedListing.currentMiles)
                                                    : '-'}
                                            </div>
                                        </div>
                                    </div>
                                    {/* <div className="lease-feature-cell lease-feature-row-divider">
                                        <span className="lease-feature-icon"><FiGrid size={14} /></span>
                                        <div>
                                            <div className="lease-feature-label">Description</div>
                                            <div className="lease-feature-text">{selectedListing.description?.trim() ? selectedListing.description : 'No description available'}</div>
                                        </div>
                                    </div> */}
                                </div>

                                {selectedListing.disclaimer?.trim() && (
                                    <div className="mt-4 rounded-2xl border border-[#d9d3df] bg-white/65 px-4 py-3">
                                        <div className="text-sm font-bold text-[#7a33b8]">Disclaimer:</div>
                                        <div className="mt-1 text-[15px] text-gray-700 leading-6 font-extrabold">
                                            {selectedListing.disclaimer}
                                        </div>
                                        <div className="text-sm font-bold text-[#7a33b8]">Description:</div>
                                        <div className="mt-1 text-sm text-[#4f4a57] leading-6">
                                           {publicDisclaimer.trim() || selectedListing.disclaimer?.trim() || "No disclaimer available"} {selectedListing.description?.trim() ? selectedListing.description : 'No description available'}
                                        </div>
                                    </div>
                                )}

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
