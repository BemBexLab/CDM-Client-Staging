"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { createLeaseReservationPayment } from "@/lib/api";

interface Listing {
    id?: string | number;
    make?: string;
    model?: string;
    year?: number | string;
    trim?: string;
    monthlyPayment?: number | string;
    price?: number | string;
    mileagePerYear?: number;
    currentMiles?: number;
    description?: string;
    dealerId?: string;
    brokerId?: string;
    image?: string;
    images?: any[];
    photos?: any[];
    imageUrl?: string;
    url?: string;
}

const RESERVATION_FEE_USD = 200.0;

const resolveImage = (l?: Listing) => {
    if (!l) return "/AllCars/carskeletonimage.webp";
    if (typeof (l as any).image === "string" && (l as any).image) return (l as any).image;
    if (typeof (l as any).imageUrl === "string" && (l as any).imageUrl) return (l as any).imageUrl;
    if (typeof (l as any).url === "string" && (l as any).url) return (l as any).url;

    const imgs = (l as any).images ?? (l as any).photos ?? [];
    if (Array.isArray(imgs) && imgs.length > 0) {
        const first = imgs[0];
        if (!first) return "/AllCars/carskeletonimage.webp";
        if (typeof first === "string") return first;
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
    const [reserveError, setReserveError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [contact, setContact] = useState({
        fullName: "",
        email: "",
        phone: "",
        address1: "",
        city: "",
        state: "",
        zip: "",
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

        const id = searchParams?.get("listingId");
        if (id) {
            setListing({
                id,
                make: searchParams?.get("make") || "",
                model: searchParams?.get("model") || "",
                year: searchParams?.get("year") || "",
                trim: searchParams?.get("trim") || "",
                monthlyPayment: searchParams?.get("monthlyPayment") || searchParams?.get("price") || "",
                image: searchParams?.get("image") || "",
            });
        }
        setLoading(false);
    }, [searchParams]);

    const monthlyPayment = useMemo(() => {
        if (!listing) return 0;
        const raw = listing.monthlyPayment ?? listing.price;
        const n = Number(raw);
        return Number.isFinite(n) && !Number.isNaN(n) ? n : 0;
    }, [listing]);

    const reservationFee = useMemo(() => {
        return RESERVATION_FEE_USD;
    }, []);

    const isContactValid =
        !!contact.fullName.trim() &&
        !!contact.email.trim() &&
        !!contact.phone.trim();

    const handleReserveDeal = async (e?: FormEvent) => {
    e?.preventDefault();

    if (!listing?.id || !isContactValid || isSubmitting) {
        return;
    }

    setIsSubmitting(true);
    setReserveError("");

    try {
        // 1. Create reservation in your existing backend/database
        const reservationResponse = await createLeaseReservationPayment({
            leaseListingId: String(listing.id),
            fullName: contact.fullName,
            email: contact.email,
            phone: contact.phone,
            address1: contact.address1,
            city: contact.city,
            state: contact.state,
            zip: contact.zip,
            useDemoPayment: true,
            paymentIntentId: `demo_payment_intent_${Date.now()}`,
        });

        console.log("RESERVATION RESPONSE:", reservationResponse);

        // 2. Get the actual reservation ID
        const reservationId =
            reservationResponse?.reservation?.id ??
            reservationResponse?.reservationId ??
            reservationResponse?.id;

        if (!reservationId) {
            throw new Error(
                "Reservation was created, but no reservation ID was returned."
            );
        }

        // 3. Send reservation to HubSpot
        const hubspotResponse = await fetch(
            "/api/send-lease-reservation-to-hubspot",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    reservationId: String(reservationId),

                    customerName: contact.fullName,
                    customerEmail: contact.email,
                    customerPhone: contact.phone,
                    customerAddress: contact.address1,
                    customerCity: contact.city,
                    customerState: contact.state,
                    customerZip: contact.zip,

                    leaseListingId: String(listing.id),

                    reservationStatus: "Completed",
                    contactStatus: "Not contacted",
                    contactNotes: "",

                    dealerId: listing.dealerId || "",
brokerId: listing.brokerId || "",
leaseLeadId: "",

                    vehicleYear: listing.year,
                    vehicleMake: listing.make,
                    vehicleModel: listing.model,
                    vehicleTrim: listing.trim,
                    vehicleType: "",

                    monthlyPayment: listing.monthlyPayment,
                    mileagePerYear: listing.mileagePerYear,

                    currentMiles: listing.currentMiles ?? "",
                    
                    dealsAvailable: "",

                    vehicleDescription: listing.description ?? "",
                    vehicleDisclaimer: "Taxes and shipping not included",
                }),
            }
        );

        const hubspotData = await hubspotResponse.json();

        if (!hubspotResponse.ok) {
            console.error("HubSpot error:", hubspotData);

            throw new Error(
                hubspotData?.message ||
                hubspotData?.error ||
                "Failed to send reservation to HubSpot."
            );
        }

        console.log(
            "Reservation successfully sent to HubSpot:",
            hubspotData
        );

        setSubmitted(true);

        try {
            sessionStorage.removeItem("checkoutListing");
        } catch (e) {}
    } catch (error: any) {
        console.error("Failed to reserve lease deal", error);

        setReserveError(
            error?.message ||
            "Unable to submit your reservation right now."
        );
    } finally {
        setIsSubmitting(false);
    }
};

    if (loading) return <div className="p-6">Loading...</div>;

    if (!listing) {
        return (
            <div className="max-w-4xl mx-auto p-6">
                <button onClick={() => router.back()} className="text-sm text-gray-600 mb-4">&larr; Back</button>
                <div className="bg-white shadow rounded-lg p-6">
                    <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
                    <p className="text-sm text-gray-600 mt-2">No lease listing is selected yet. Please choose a deal first.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-6">
            <button onClick={() => router.back()} className="text-sm text-gray-600 mb-4">&larr; Back</button>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="p-6">
                    <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
                    <p className="text-sm text-gray-600 mt-1">Fill in your contact details to reserve this lease deal. Our team will follow up to finalize the next steps.</p>
                </div>

                <div className="p-6 border-t">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <section>
                                <h2 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-600">
                                    <input disabled={submitted} value={contact.fullName} onChange={(e) => setContact((prev) => ({ ...prev, fullName: e.target.value }))} placeholder="Full name" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.email} onChange={(e) => setContact((prev) => ({ ...prev, email: e.target.value }))} placeholder="Email address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.phone} onChange={(e) => setContact((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Phone" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.address1} onChange={(e) => setContact((prev) => ({ ...prev, address1: e.target.value }))} placeholder="Address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.city} onChange={(e) => setContact((prev) => ({ ...prev, city: e.target.value }))} placeholder="City" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.state} onChange={(e) => setContact((prev) => ({ ...prev, state: e.target.value }))} placeholder="State" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={submitted} value={contact.zip} onChange={(e) => setContact((prev) => ({ ...prev, zip: e.target.value }))} placeholder="ZIP" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                </div>
                            </section>

                            {reserveError && (
                                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {reserveError}
                                </div>
                            )}

                            <div className="pt-4">
                                <button type="button" onClick={handleReserveDeal} disabled={!isContactValid || isSubmitting || submitted} className={`w-full py-3 rounded-md text-white font-medium ${isContactValid && !isSubmitting && !submitted ? "bg-[#7800B0] hover:bg-[#620091]" : "bg-gray-300 cursor-not-allowed"}`}>
                                    {submitted ? "Reservation submitted" : isSubmitting ? "Submitting reservation..." : "Reserve deal"}
                                </button>
                            </div>
                        </div>

                        <aside className="lg:col-span-1 bg-gray-50 p-4 rounded-lg shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="relative w-24 h-16 bg-white rounded overflow-hidden border">
                                    <Image src={resolveImage(listing)} alt={`${listing.make} ${listing.model}`} fill className="object-cover" />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-gray-900">{`${listing.year ? `${listing.year} ` : ""}${listing.make || ""} ${listing.model || ""}`.trim() || "Selected vehicle"}</div>
                                    <div className="text-sm text-gray-600">{listing?.trim ?? ""}</div>
                                </div>
                            </div>

                            <div className="mt-4 border-t pt-4 space-y-2 text-sm text-gray-600">
                                <div className="flex justify-between"><div>Lease payment</div><div className="font-medium">${monthlyPayment.toFixed(2)}/mo</div></div>
                                {/* <div className="flex justify-between"><div>Reservation fee</div><div>${reservationFee.toFixed(2)}</div></div> */}
                                <div className="flex justify-between"><div>Contact-only reserve</div><div>Enabled</div></div>
                                <div className="flex justify-between text-lg font-bold pt-2"><div>Next step</div><div>Submit details</div></div>
                                <p className="pt-2 text-xs text-gray-500">
                                    State taxes, fees, and shipping are not included. Submit your contact details to reserve this deal and our team will follow up with the reservation process. {listing.mileagePerYear ? new Intl.NumberFormat("en-US").format(listing.mileagePerYear) : "2,000"} miles/year
                                </p>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {submitted && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
                    <div className="text-green-800 font-medium">Reservation request submitted</div>
                    <div className="text-sm text-gray-700 mt-1">Your contact details were sent successfully and our team will follow up with the next steps.</div>
                </div>
            )}

        </div>
    );
}

