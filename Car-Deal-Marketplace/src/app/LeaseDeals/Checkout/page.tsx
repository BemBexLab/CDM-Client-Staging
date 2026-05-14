"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

interface Listing {
    id?: string | number;
    make?: string;
    model?: string;
    year?: number | string;
    trim?: string;
    monthlyPayment?: number | string;
    price?: number | string;
    image?: string;
    images?: any[];
    photos?: any[];
    imageUrl?: string;
    url?: string;
}

const resolveImage = (l?: Listing) => {
    if (!l) return "/AllCars/carskeletonimage.webp";
    // explicit single-image fields
    if (typeof (l as any).image === 'string' && (l as any).image) return (l as any).image;
    if (typeof (l as any).imageUrl === 'string' && (l as any).imageUrl) return (l as any).imageUrl;
    if (typeof (l as any).url === 'string' && (l as any).url) return (l as any).url;

    // support both `images` and `photos` arrays (strings or objects)
    const imgs = (l as any).images ?? (l as any).photos ?? [];
    if (Array.isArray(imgs) && imgs.length > 0) {
        const first = imgs[0];
        if (!first) return "/AllCars/carskeletonimage.webp";
        if (typeof first === 'string') return first;
        return (first as any).imageUrl || (first as any).url || (first as any).src || "/AllCars/carskeletonimage.webp";
    }

    return "/AllCars/carskeletonimage.webp";
};

export default function CheckoutPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [listing, setListing] = useState<Listing | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitted, setSubmitted] = useState(false);

    const [contact, setContact] = useState({
        fullName: "",
        email: "",
        phone: "",
        address1: "",
        city: "",
        state: "",
        zip: "",
    });

    const [payment, setPayment] = useState({
        nameOnCard: "",
        cardNumber: "",
        expiry: "",
        cvc: "",
        saveCard: true,
    });

    useEffect(() => {
        setLoading(true);
        try {
            const raw = typeof window !== "undefined" ? sessionStorage.getItem("checkoutListing") : null;
            if (raw) {
                const parsed = JSON.parse(raw);
                setListing(parsed);
                setLoading(false);
                return;
            }
        } catch (e) { }

        // fallback to query params
        const id = searchParams?.get("listingId");
        if (id) {
            const l: Listing = {
                id,
                make: searchParams?.get("make") || "",
                model: searchParams?.get("model") || "",
                year: searchParams?.get("year") || "",
                trim: searchParams?.get("trim") || "",
                monthlyPayment: searchParams?.get("monthlyPayment") || searchParams?.get("price") || "",
                image: searchParams?.get("image") || "",
            };
            setListing(l);
        }
        setLoading(false);
    }, [searchParams]);

    const priceNumber = useMemo(() => {
        if (!listing) return 0;
        const raw = listing.monthlyPayment ?? listing.price;
        const n = Number(raw);
        return Number.isFinite(n) && !Number.isNaN(n) ? n : 0;
    }, [listing]);

    const taxRate = 0.085;
    const taxes = +(priceNumber * taxRate).toFixed(2);
    const fees = 49;
    const total = +(priceNumber + taxes + fees).toFixed(2);

    const isFormValid = contact.fullName && contact.email && payment.cardNumber.length >= 12 && payment.expiry && payment.cvc.length >= 3;

    const handlePlaceOrder = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!isFormValid) return;
        setSubmitted(true);
        try {
            sessionStorage.removeItem("checkoutListing");
        } catch (e) { }
    };

    if (loading) return <div className="p-6">Loading...</div>;

    return (
        <div className="max-w-6xl mx-auto p-6">
            <button onClick={() => router.back()} className="text-sm text-gray-600 mb-4">&larr; Back</button>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="p-6">
                    <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
                    <p className="text-sm text-gray-600 mt-1">Secure checkout — review your order and complete payment.</p>
                </div>

                <div className="p-6 border-t">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 space-y-6">
                            <section>
                                <h2 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-600">
                                    <input value={contact.fullName} onChange={(e) => setContact(prev => ({ ...prev, fullName: e.target.value }))} placeholder="Full name" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.email} onChange={(e) => setContact(prev => ({ ...prev, email: e.target.value }))} placeholder="Email address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.phone} onChange={(e) => setContact(prev => ({ ...prev, phone: e.target.value }))} placeholder="Phone" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.address1} onChange={(e) => setContact(prev => ({ ...prev, address1: e.target.value }))} placeholder="Address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.city} onChange={(e) => setContact(prev => ({ ...prev, city: e.target.value }))} placeholder="City" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.state} onChange={(e) => setContact(prev => ({ ...prev, state: e.target.value }))} placeholder="State" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                    <input value={contact.zip} onChange={(e) => setContact(prev => ({ ...prev, zip: e.target.value }))} placeholder="ZIP" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                </div>
                            </section>

                            <section>
                                <h2 className="text-sm font-medium text-gray-700 mb-3">Payment Details</h2>
                                <div className="space-y-3 text-gray-600">

                                    <input value={payment.nameOnCard} onChange={(e) => setPayment(prev => ({ ...prev, nameOnCard: e.target.value }))} placeholder="Name on card" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />

                                    <input value={payment.cardNumber} onChange={(e) => {
                                        const raw = e.target.value.replace(/\D/g, '').slice(0, 19);
                                        const spaced = raw.replace(/(.{4})/g, '$1 ').trim();
                                        setPayment(prev => ({ ...prev, cardNumber: spaced }));
                                    }} placeholder="Card number" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />

                                    <div className="grid grid-cols-3 gap-3">
                                        <input value={payment.expiry} onChange={(e) => {
                                            let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                                            if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
                                            setPayment(prev => ({ ...prev, expiry: v }));
                                        }} placeholder="MM/YY" className="border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                        <input value={payment.cvc} onChange={(e) => setPayment(prev => ({ ...prev, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="CVC" className="border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0]" />
                                        <label className="flex items-center gap-2 text-sm text-gray-600">
                                            <input type="checkbox" checked={payment.saveCard} onChange={(e) => setPayment(prev => ({ ...prev, saveCard: e.target.checked }))} />
                                            Save card
                                        </label>
                                    </div>
                                </div>
                            </section>

                            <div className="pt-4">
                                <button type="submit" disabled={!isFormValid} className={`w-full py-3 rounded-md text-white font-medium ${isFormValid ? 'bg-[#7800B0] hover:bg-[#620091]' : 'bg-gray-300 cursor-not-allowed'}`}>
                                    {submitted ? 'Payment Completed' : `Place Order — $${total}`}
                                </button>
                            </div>
                        </form>

                        <aside className="lg:col-span-1 bg-gray-50 p-4 rounded-lg shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="relative w-24 h-16 bg-white rounded overflow-hidden border">
                                    {listing && <Image src={resolveImage(listing)} alt={`${listing.make} ${listing.model}`} fill className="object-cover" />}
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-gray-900">{listing ? `${listing.year ? listing.year + ' ' : ''}${listing.make || ''} ${listing.model || ''}`.trim() : 'Selected vehicle'}</div>
                                    <div className="text-sm text-gray-600">{listing?.trim ?? ''}</div>
                                </div>
                            </div>

                            <div className="mt-4 border-t pt-4 space-y-2 text-sm text-gray-600">
                                <div className="flex justify-between"><div>Price</div><div className="font-medium">${priceNumber || '0.00'}</div></div>
                                <div className="flex justify-between"><div>Taxes</div><div>${taxes.toFixed(2)}</div></div>
                                <div className="flex justify-between"><div>Processing & fees</div><div>${fees.toFixed(2)}</div></div>
                                <div className="flex justify-between text-lg font-bold pt-2"><div>Total</div><div>${total.toFixed(2)}</div></div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {submitted && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
                    <div className="text-green-800 font-medium">Order completed</div>
                    <div className="text-sm text-gray-700 mt-1">This is a frontend-only demo checkout. We'll add backend integration later.</div>
                </div>
            )}
        </div>
    );
}
