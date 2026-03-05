

"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { removeFavoriteByListing } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/components/AuthProvider';
import { FaHeart } from 'react-icons/fa';
import LeadForm from '@/app/AllCars/components/CarCards/LeadForm';

const Favorite = () => {
    const { favorites, loadFavorites, setFavorites } = useAuth();
    const [favs, setFavs] = useState<any[]>(favorites ?? []);
    const [loading, setLoading] = useState(favorites === null || favorites === undefined);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const { user, profile } = useAuth();

    const [showPopup, setShowPopup] = useState(false);
    const [selectedListingId, setSelectedListingId] = useState<string>("");
    const [selectedDealerId, setSelectedDealerId] = useState<string>("");

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                if (favorites !== null && favorites !== undefined) {
                    setFavs(favorites);
                    return;
                }

                if (loadFavorites) {
                    const data = await loadFavorites();
                    if (!mounted) return;
                    setFavs(Array.isArray(data) ? data : []);
                }
            } catch (err: any) {
                console.error('Failed to load favorites:', err);
                setError(err?.message || 'Failed to load favorites');
                // If unauthorized, redirect to login
                if (err?.message && /unauthorized|token|401|403/i.test(err.message)) {
                    try { router.push('/Auth/login'); } catch { }
                }
            } finally {
                if (mounted) setLoading(false);
            }
        })();

        return () => { mounted = false; };
    }, [router, favorites, loadFavorites]);

    const handleRemove = async (listingId: string) => {
        try {
            await removeFavoriteByListing(listingId);
            const next = favs.filter((f) => f.listingId !== listingId);
            setFavs(next);
            if (setFavorites) setFavorites(next);
            try { window.dispatchEvent(new CustomEvent('favorites:changed', { detail: { action: 'removed', listingId } })); } catch (e) { }
        } catch (err) {
            console.error('Failed to remove favorite:', err);
        }
    };

    if (loading) return <div className="p-6">Loading favorites...</div>;
    if (error) return <div className="p-6 text-red-500">{error}</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 text-black">My Favorites</h2>
            {favs.length === 0 && <div className="text-gray-500">No favorites yet.</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 place-items-center w-full">
                {favs.map((f) => {
                    const listing = f.listing || {};
                    const firstImage = listing.images?.[0];
                    const imageUrl = firstImage ? (typeof firstImage === 'string' ? firstImage : firstImage.imageUrl) : '/placeholder.svg';

                    return (
                        <Link
                            key={f.id}
                            href={`/AllCars/${listing.id}`}
                            className="block group"
                            prefetch={false}
                        >
                            <div className="w-[280px] h-[420px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden group-hover:shadow-lg flex flex-col">
                                <div className="relative mt-4 px-2">
                                    <Image
                                        src={imageUrl}
                                        alt={`${listing.year || ''} ${listing.make || ''} ${listing.model || ''}`}
                                        width={400}
                                        height={150}
                                        className="w-full h-[150px] object-cover rounded-lg"
                                        priority
                                    />

                                    <button
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            try {
                                                const { data } = await supabase.auth.getSession();
                                                const token = data.session?.access_token;
                                                if (!token) {
                                                    router.push('/Auth/login');
                                                    return;
                                                }
                                                // unfavorite
                                                await removeFavoriteByListing(listing.id);
                                                setFavs((p) => p.filter((it) => it.listingId !== listing.id));
                                            } catch (err) {
                                                console.error('Unfavorite failed:', err);
                                            }
                                        }}
                                        className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"
                                        aria-label="Toggle favorite"
                                    >
                                        <FaHeart className={`h-5 w-5 ${'text-red-500'}`} />
                                    </button>
                                </div>

                                <div className="p-4 flex flex-col grow justify-between">
                                    <h3 className="font-bold text-gray-900 mb-2 text-base">
                                        {listing.year || ''} {listing.make || ''} {listing.model || ''}
                                    </h3>
                                    <div className="mb-3 flex flex-col gap-1">
                                        <div className="flex justify-between items-baseline">
                                            <span className="text-[15px] text-black font-medium leading-tight">
                                                {listing.mileage ?? 0} mi
                                            </span>
                                            <span className="text-[24px] font-bold text-[#7800B0] leading-tight">
                                                ${listing.price ?? ''}
                                            </span>
                                        </div>
                                        <span className="text-[15px] text-black font-normal">
                                            {listing.engine ?? ''}
                                        </span>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setSelectedListingId(listing.id);
                                            setSelectedDealerId(listing.dealerId || '');
                                            setShowPopup(true);
                                        }}
                                        className="w-full bg-[#7800B0] text-white py-2 px-4 rounded-full text-sm font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors my-5"
                                    >
                                        Request info
                                    </button>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
            {showPopup && (
                <LeadForm
                    listingId={selectedListingId}
                    dealerId={selectedDealerId}
                    onClose={() => setShowPopup(false)}
                />
            )}
        </div>
    );
};

export default Favorite;