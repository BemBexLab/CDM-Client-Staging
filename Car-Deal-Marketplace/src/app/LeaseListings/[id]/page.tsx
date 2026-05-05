"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams, notFound, useRouter } from "next/navigation";
import { ChevronUp, ChevronDown } from "lucide-react";
import { MdOutlineCall } from "react-icons/md";
import { BsChatLeftText } from "react-icons/bs";
import { IoStar as StarIcon } from "react-icons/io5";
import { AiOutlineExclamationCircle } from "react-icons/ai";
import { IoChevronBackOutline } from "react-icons/io5";
import { FaHeart } from "react-icons/fa";

import { fetchLeaseListingById, fetchMyFavorites, createFavorite, removeFavoriteByListing } from "@/lib/api";
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/components/AuthProvider';

import NotifyMe from "@/app/AllCars/components/CarCardDetail/NotifyMe";
import CarDetailsSection from "@/app/AllCars/components/CarCardDetail/Features";
import { FaCalendar, FaCar, FaGasPump, FaInfoCircle, FaRoad, FaTachometerAlt, FaTag } from "react-icons/fa";
import Brands from "@/app/AllCars/components/CarCardDetail/BrandsSlider";

export default function LeaseDetail() {
    const params = useParams();
    const id = params?.id as string;
    const router = useRouter();
    const { user, profile } = useAuth();

    const [listing, setListing] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [activeImage, setActiveImage] = useState(0);
    const [thumbnailPage, setThumbnailPage] = useState(0);
    const [thumbnailsPerPage, setThumbnailsPerPage] = useState(5);
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
    const [togglingFavorite, setTogglingFavorite] = useState<boolean>(false);
    const [pendingAddIds, setPendingAddIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            setThumbnailsPerPage(width < 640 ? 4 : 5);
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        fetchLeaseListingById(id)
            .then((data) => {
                setListing(data);

                if (Array.isArray(data.photos)) {
                    setImageUrls(data.photos.map((p: any) => (typeof p === 'string' ? p : p.imageUrl)));
                } else if (Array.isArray(data.images)) {
                    const urls = data.images.map((img: any) => (typeof img === 'string' ? img : img.imageUrl));
                    setImageUrls(urls);
                } else {
                    setImageUrls([]);
                }

                setError(null);
            })
            .catch((err) => {
                setError("Listing not found");
                setListing(null);
                setImageUrls([]);
            })
            .finally(() => setLoading(false));
    }, [id]);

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

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div>Loading...</div>
            </div>
        );
    }

    if (error || !listing) {
        notFound();
    }

    const images = imageUrls;
    const startIndex = thumbnailPage * thumbnailsPerPage;
    const visibleThumbnails = images.slice(startIndex, startIndex + thumbnailsPerPage);

    // Map lease listing to a `car` shape expected by AllCars detail components
    const car: any = {
        id: listing.id,
        dealerId: listing.dealerId,
        year: listing.year,
        make: listing.make,
        model: listing.model,
        trim: listing.trim,
        price: listing.monthlyPayment ?? 0,
        location: listing.location || '',
        mileage: listing.mileagePerYear ?? 0,
        images: images,
        dealerRating: listing.dealerRating,
        dealerReviewCount: listing.dealerReviewCount,
        deal: listing.dealsAvailable || '',
        dealAmountBelowMarket: undefined,
        overview: { trim: listing.trim || '', condition: '', vin: '', stockNumber: '' },
        fuelEconomy: { tankSize: '', city: '', highway: '', combined: '' },
        measurements: { doors: '', frontLegroom: '', backLegroom: '', cargoVolume: '' },
        history: { accidentCount: 0, ownerCount: 0, hasCleanTitle: false },
        safetyRatings: { overall: 0, side: 0, frontal: 0, rollover: 0 },
        options: [],
        exteriorColor: listing.exteriorColor || '',
        interiorColor: listing.interiorColor || '',
        transmission: listing.transmission || '',
        fuelType: listing.fuelType || '',
        horsepower: listing.horsepower || undefined,
        features: listing.description || '',
        priceLabel: listing.monthlyPayment ? `$${listing.monthlyPayment}` : undefined,
    };

    return (
        <div>
            <main className=" bg-white flex flex-col items-center justify-start py-6 px-2 overflow-x-hidden max-md:px-2 max-lg:px-10">
                <div className="w-full max-w-[1300px] mb-2">
                    <Link
                        href="/LeaseListings"
                        className="flex items-center text-[14px] text-[#7800B0] font-bold hover:underline"
                    >
                        <IoChevronBackOutline size={15} className="" />
                        All Results
                    </Link>
                </div>

                <div className="w-full max-w-[1300px] flex flex-col xl:flex-row gap-6 md:gap-8 items-center xl:items-start justify-between">
                    {/* Thumbnails + Main Image wrapper */}
                    <div className="flex flex-col-reverse xl:flex-row items-center gap-4 md:gap-6 w-full md:w-auto">
                        {/* Thumbnail Column */}
                        <div className="flex sm:flex-row xl:flex-col items-center justify-center gap-2">
                            <button
                                className="p-1 w-8 h-8 flex items-center justify-center"
                                disabled={thumbnailPage === 0}
                                onClick={() => setThumbnailPage((prev) => Math.max(prev - 1, 0))}
                            >
                                <ChevronUp className="w-8 h-8 text-[#7800B0]" />
                            </button>

                            <div className="flex sm:flex-row md:flex-col gap-2 overflow-x-auto">
                                {visibleThumbnails.map((img: string, i: number) => {
                                    const actualIndex = startIndex + i;
                                    return (
                                        <button
                                            key={img + actualIndex}
                                            className={`rounded-lg overflow-hidden border-2 w-[60px] h-[44px] sm:w-[64px] sm:h-[48px] md:w-[96px] md:h-[64px] flex items-center justify-center ${actualIndex === activeImage
                                                ? "border-[#7800B0]"
                                                : "border-gray-200"
                                                }`}
                                            onClick={() => setActiveImage(actualIndex)}
                                            style={{ background: "#f5f5f5" }}
                                        >
                                            <Image
                                                src={img || "/AllCars/carskeletonimage.webp"}
                                                alt={`car ${actualIndex + 1}`}
                                                width={96}
                                                height={72}
                                                className="object-cover w-full h-full"
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                className="p-1 w-8 h-8 flex items-center justify-center"
                                disabled={(thumbnailPage + 1) * thumbnailsPerPage >= images.length}
                                onClick={() => setThumbnailPage((prev) => prev + 1)}
                            >
                                <ChevronDown className="w-8 h-8 text-[#7800B0]" />
                            </button>
                        </div>

                        {/* Main Image */}
                        <div className="rounded-xl overflow-hidden w-full h-[300px] sm:h-[400px] md:w-[580px] md:h-[435px] relative">
                            <Image
                                src={images[activeImage] || "/AllCars/carskeletonimage.webp"}
                                alt="Main car"
                                fill
                                className="object-contain p-2"
                                sizes="(max-width: 768px) 100vw, 580px"
                                priority
                            />
                            {(!user || (profile && (profile.role || '').toString().toUpperCase() === 'BUYER')) && (
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        e.stopPropagation();

                                        if (togglingFavorite) return;

                                        try {
                                            const { data } = await supabase.auth.getSession();
                                            const token = data.session?.access_token;
                                            if (!token) {
                                                router.push('/Auth/login');
                                                return;
                                            }

                                            setTogglingFavorite(true);
                                            const isFav = favoriteIds.has(id);

                                            setFavoriteIds((prev) => {
                                                const copy = new Set(prev);
                                                if (isFav) copy.delete(id);
                                                else copy.add(id);
                                                return copy;
                                            });

                                            if (!isFav) {
                                                setPendingAddIds((prev) => {
                                                    const copy = new Set(prev);
                                                    copy.add(id);
                                                    return copy;
                                                });
                                            }

                                            if (isFav) {
                                                await removeFavoriteByListing(id);
                                                try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'removed', listingId: id } })); } catch (e) { }
                                            } else {
                                                await createFavorite(id);
                                                setPendingAddIds((prev) => {
                                                    const copy = new Set(prev);
                                                    copy.delete(id);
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
                                            console.error('Favorite action failed:', err);
                                            setFavoriteIds((prev) => {
                                                const copy = new Set(prev);
                                                if (copy.has(id)) copy.delete(id);
                                                else copy.add(id);
                                                return copy;
                                            });
                                            setPendingAddIds((prev) => {
                                                const copy = new Set(prev);
                                                copy.delete(id);
                                                return copy;
                                            });
                                        } finally {
                                            setTogglingFavorite(false);
                                        }
                                    }}
                                    className={`absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200 group/heart ${togglingFavorite ? 'cursor-wait' : 'cursor-pointer'} z-10`}
                                    aria-label="Toggle favorite"
                                >
                                    <FaHeart
                                        className={`h-5 w-5 transition-all duration-200 ${(favoriteIds.has(id) || pendingAddIds.has(id))
                                            ? 'text-red-500 drop-shadow-sm'
                                            : 'text-gray-400 group-hover/heart:text-red-300'
                                            }`}
                                    />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Car Info */}
                    <div className="flex-1 min-w-[340px] w-full">
                        <div className="mb-4 max-sm:mt-3 max-md:mt-5">
                            <div className="text-[24px] sm:text-[28px] md:text-[30px] font-semibold text-black mb-1">
                                {car.year} {car.make} {car.model}
                            </div>
                            <div className="text-[14px] sm:text-[15px] text-black mb-4">
                                {car.location}
                            </div>

                            <div className="flex flex-row items-start justify-between gap-6 lg:gap-32">
                                <div className="flex flex-col">
                                    <span className="text-[#7800B0] text-[24px] sm:text-[28px] font-bold">
                                        {'$' + new Intl.NumberFormat('en-US').format(car.price ?? 0)}
                                    </span>
                                    {car.dealerRating !== undefined && (
                                        <>
                                            <div className="flex items-center gap-1 mt-2">
                                                <span className="text-[14px] font-bold text-black/90">
                                                    Dealer Rating
                                                </span>
                                                <span className="text-[#7800B0] text-sm font-semibold underline cursor-pointer">
                                                    ({car.dealerReviewCount || 0} reviews)
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-[2px] mt-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <StarIcon
                                                        key={i}
                                                        className="w-[25px] h-[25px]"
                                                        fill={
                                                            i < (car.dealerRating || 0)
                                                                ? "#FFB200"
                                                                : "#D2D2D2"
                                                        }
                                                        stroke="#ffc700"
                                                    />
                                                ))}
                                                <span className="ml-2 text-black font-semibold text-[15px]">
                                                    {car.dealerRating?.toFixed(1)}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="flex flex-col items-start justify-center 2xl:pr-25 mt-2 sm:mt-0">
                                    {/* {car.deal && (
                                        <div className="flex items-center gap-1 mb-2">
                                            <Image
                                                src={`/icons/${car.deal}.svg`}
                                                alt={car.deal}
                                                width={18}
                                                height={18}
                                                className="object-contain"
                                            />
                                            <span className="text-sm font-semibold text-black">
                                                {car.deal}
                                            </span>
                                        </div>
                                    )} */}
                                    {car.dealAmountBelowMarket && (
                                        <span className="text-black text-xs font-semibold items-center gap-2 flex">
                                            {'$' + new Intl.NumberFormat('en-US').format(car.dealAmountBelowMarket ?? 0)} below market
                                            <AiOutlineExclamationCircle size={18} />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                            <dl className="grid grid-cols-2 sm:grid-cols-2 gap-4 text-black text-sm">
                                {(() => {
                                    const details = [
                                        { key: 'make', label: 'Make', value: car.make, icon: FaCar },
                                        { key: 'model', label: 'Model', value: car.model, icon: FaCar },
                                        { key: 'year', label: 'Year', value: car.year, icon: FaCalendar },
                                        { key: 'trim', label: 'Trim', value: car.trim, icon: FaTag },
                                        { key: 'condition', label: 'Condition', value: car.overview?.condition, icon: FaInfoCircle },
                                        { key: 'vin', label: 'VIN', value: car.overview?.vin, icon: FaInfoCircle },
                                        { key: 'type', label: 'Body type', value: car.type, icon: FaRoad },
                                        { key: 'stock', label: 'Stock number', value: car.id ? String(car.id).slice(0, 6).toUpperCase() : undefined, icon: FaTag },
                                        { key: 'mileage', label: 'Mileage', value: `${new Intl.NumberFormat('en-US').format(car.mileage ?? 0)} mi`, icon: FaTachometerAlt },
                                        { key: 'engine', label: 'Engine', value: car.engine, icon: FaGasPump },
                                    ];

                                    return details.map((d) => {
                                        if (d.value === undefined || d.value === null || d.value === '') return null;
                                        const Icon = d.icon;
                                        return (
                                            <div key={d.key} className="flex items-start gap-3 bg-white p-2 rounded-md shadow-sm border border-gray-50">
                                                <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-[#f8f2fb] text-[#7800B0]">
                                                    <Icon className="w-4 h-4 md:w-5 md:h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <dt className="text-xs text-[#7800B0] font-medium">{d.label}</dt>
                                                    <dd className="text-base font-semibold text-gray-900 truncate">{d.value}</dd>
                                                </div>
                                            </div>
                                        );
                                    });
                                })()}
                            </dl>
                        </div>


                    </div>
                </div>

                <Brands />
            </main>
            {/* <CarDetailsSection car={car} />
            <NotifyMe /> */}
        </div>
    );
}
