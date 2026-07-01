"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
    CardCvcElement,
    CardExpiryElement,
    CardNumberElement,
    Elements,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Swal from "sweetalert2";
import {
    confirmLeaseReservationPayment,
    createLeaseReservationPayment,
    getPublicLeaseConfig,
} from "@/lib/api";

interface Listing {
    id?: string | number;
    make?: string;
    model?: string;
    year?: number | string;
    trim?: string;
    monthlyPayment?: number | string;
    price?: number | string;
    mileagePerYear?: number;
    image?: string;
    images?: any[];
    photos?: any[];
    imageUrl?: string;
    url?: string;
}

interface LeaseConfig {
    contactNumber?: string;
    reservePrice?: number;
}

interface PaymentSession {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    leaseLeadId: string;
}

interface PaymentFeedback {
    type: "success" | "error";
    title: string;
    message: string;
}

const RESERVATION_FEE_USD = 200.0;

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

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

function showPaymentNotice(type: "success" | "error", message: string) {
    void Swal.fire({
        icon: type,
        title: type === "success" ? "Payment successful" : "Payment failed",
        text: message,
        confirmButtonText: type === "success" ? "Continue" : "Try again",
        confirmButtonColor: type === "success" ? "#16a34a" : "#dc2626",
    });
}

export default function CheckoutPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [listing, setListing] = useState<Listing | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitted, setSubmitted] = useState(false);
    const [leaseConfig, setLeaseConfig] = useState<LeaseConfig | null>(null);
    const [configError, setConfigError] = useState("");
    const [paymentSession, setPaymentSession] = useState<PaymentSession | null>(null);
    const [paymentError, setPaymentError] = useState("");
    const [isCreatingIntent, setIsCreatingIntent] = useState(false);
    const [paymentFeedback, setPaymentFeedback] = useState<PaymentFeedback | null>(null);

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

    useEffect(() => {
        let mounted = true;

        getPublicLeaseConfig()
            .then((config) => {
                if (!mounted) return;
                setLeaseConfig(config);
            })
            .catch((error) => {
                if (!mounted) return;
                console.error("Failed to load lease config", error);
                setConfigError("Unable to load the latest reservation fee. Using the default secure checkout amount.");
            });

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        if (!paymentFeedback) return;
        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }, [paymentFeedback]);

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

    const handleStartCheckout = async (e?: FormEvent) => {
        e?.preventDefault();

        if (!listing?.id || !isContactValid || paymentSession) {
            return;
        }

        setIsCreatingIntent(true);
        setPaymentError("");

        try {
            const session = await createLeaseReservationPayment({
                leaseListingId: String(listing.id),
                fullName: contact.fullName,
                email: contact.email,
                phone: contact.phone,
                address1: contact.address1,
                city: contact.city,
                state: contact.state,
                zip: contact.zip,
            });
            setPaymentSession(session);
        } catch (error: any) {
            console.error("Failed to start secure checkout", error);
            setPaymentError(error?.message || "Unable to start secure checkout.");
            setPaymentFeedback({
                type: "error",
                title: "Unable to start payment",
                message: error?.message || "We could not start the secure card checkout. Please try again.",
            });
        } finally {
            setIsCreatingIntent(false);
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
                    <p className="text-sm text-gray-600 mt-1">Secure your lease deal with Stripe. The reservation amount is created on the backend for safety.</p>
                </div>

                {paymentFeedback && (
                    <div className={`mx-6 mb-0 rounded-lg border px-4 py-3 text-sm ${paymentFeedback.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"}`}>
                        <div className="font-semibold">{paymentFeedback.title}</div>
                        <div className="mt-1">{paymentFeedback.message}</div>
                    </div>
                )}

                <div className="p-6 border-t">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <section>
                                <h2 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-gray-600">
                                    <input disabled={!!paymentSession} value={contact.fullName} onChange={(e) => setContact((prev) => ({ ...prev, fullName: e.target.value }))} placeholder="Full name" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.email} onChange={(e) => setContact((prev) => ({ ...prev, email: e.target.value }))} placeholder="Email address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.phone} onChange={(e) => setContact((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Phone" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.address1} onChange={(e) => setContact((prev) => ({ ...prev, address1: e.target.value }))} placeholder="Address" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.city} onChange={(e) => setContact((prev) => ({ ...prev, city: e.target.value }))} placeholder="City" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.state} onChange={(e) => setContact((prev) => ({ ...prev, state: e.target.value }))} placeholder="State" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                    <input disabled={!!paymentSession} value={contact.zip} onChange={(e) => setContact((prev) => ({ ...prev, zip: e.target.value }))} placeholder="ZIP" className="w-full border rounded-md px-3 py-2 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#7800B0] disabled:bg-gray-100" />
                                </div>
                            </section>

                            <section>
                                <h2 className="text-sm font-medium text-gray-700 mb-3">Payment Details</h2>
                                {!paymentSession ? (
                                    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
                                        Stripe's secure card form will appear here after you continue to checkout.
                                    </div>
                                ) : !stripePromise ? (
                                    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                        Secure card checkout is not configured right now. Please contact support.
                                    </div>
                                ) : (
                                    <Elements
                                        stripe={stripePromise}
                                        options={{
                                            clientSecret: paymentSession.clientSecret,
                                            appearance: {
                                                theme: "stripe",
                                                variables: {
                                                    colorPrimary: "#7800B0",
                                                },
                                            },
                                        }}
                                    >
                                        <StripePaymentForm
                                            amountLabel={`$${reservationFee.toFixed(2)}`}
                                            clientSecret={paymentSession.clientSecret}
                                            contact={contact}
                                            onSuccess={() => {
                                                setSubmitted(true);
                                                setPaymentError("");
                                                setPaymentSession(null);
                                                showPaymentNotice("success", "Your reservation payment was approved.");
                                                setPaymentFeedback({
                                                    type: "success",
                                                    title: "Payment successful",
                                                    message: "Your reservation payment was approved and your lease lead has been marked as paid.",
                                                });
                                                try {
                                                    sessionStorage.removeItem("checkoutListing");
                                                } catch (e) { }
                                            }}
                                            onError={(message) => {
                                                if (!message) {
                                                    setPaymentError("");
                                                    setPaymentFeedback(null);
                                                    return;
                                                }
                                                setPaymentError(message);
                                                showPaymentNotice("error", message);
                                                setPaymentFeedback({
                                                    type: "error",
                                                    title: "Payment failed",
                                                    message,
                                                });
                                            }}
                                        />
                                    </Elements>
                                )}
                            </section>

                            {configError && (
                                <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                                    {configError}
                                </div>
                            )}

                            {paymentError && (
                                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {paymentError}
                                </div>
                            )}

                            <div className="pt-4">
                                {!paymentSession ? (
                                    <button type="button" onClick={handleStartCheckout} disabled={!isContactValid || isCreatingIntent} className={`w-full py-3 rounded-md text-white font-medium ${isContactValid && !isCreatingIntent ? "bg-[#7800B0] hover:bg-[#620091]" : "bg-gray-300 cursor-not-allowed"}`}>
                                        {isCreatingIntent ? "Starting secure checkout..." : `Continue to secure payment - $${reservationFee.toFixed(2)}`}
                                    </button>
                                ) : (
                                    <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
                                        Contact details are locked for this payment session so the backend can verify the reservation cleanly.
                                    </div>
                                )}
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
                                <div className="flex justify-between"><div>Reservation fee</div><div>${reservationFee.toFixed(2)}</div></div>
                                <div className="flex justify-between"><div>Secure processing</div><div>Included</div></div>
                                <div className="flex justify-between text-lg font-bold pt-2"><div>Pay now</div><div>${reservationFee.toFixed(2)}</div></div>
                                <p className="pt-2 text-xs text-gray-500">
                                    State taxes, fees, and shipping are not included. A $200 reservation fee is required to lock in this deal and is separate from the vehicle price and down payment. The fee is refundable only if the deal is not completed. {listing.mileagePerYear ? new Intl.NumberFormat("en-US").format(listing.mileagePerYear) : "2,000"} miles/year
                                </p>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>

            {submitted && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
                    <div className="text-green-800 font-medium">Reservation payment completed</div>
                    <div className="text-sm text-gray-700 mt-1">Your payment was verified with the backend and the lease lead has been marked as paid.</div>
                </div>
            )}

        </div>
    );
}

function StripePaymentForm({
    amountLabel,
    clientSecret,
    contact,
    onSuccess,
    onError,
}: {
    amountLabel: string;
    clientSecret: string;
    contact: {
        fullName: string;
        email: string;
        phone: string;
        address1: string;
        city: string;
        state: string;
        zip: string;
    };
    onSuccess: () => void;
    onError: (message: string) => void;
}) {
    const stripe = useStripe();
    const elements = useElements();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements || isSubmitting) {
            return;
        }

        setIsSubmitting(true);
        onError("");
        const cardElement = elements.getElement(CardNumberElement);

        if (!cardElement) {
            onError("Card form is not ready yet.");
            setIsSubmitting(false);
            return;
        }

        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
                billing_details: {
                    name: contact.fullName,
                    email: contact.email,
                    phone: contact.phone,
                    address: {
                        line1: contact.address1 || undefined,
                        city: contact.city || undefined,
                        state: contact.state || undefined,
                        postal_code: contact.zip || undefined,
                        country: "US",
                    },
                },
            },
            receipt_email: contact.email,
        });

        if (error) {
            onError(error.message || "Payment failed. Please try again.");
            setIsSubmitting(false);
            return;
        }

        if (!paymentIntent?.id) {
            onError("Payment could not be verified.");
            setIsSubmitting(false);
            return;
        }

        if (paymentIntent.status !== "succeeded") {
            const statusMessage =
                paymentIntent.status === "processing"
                    ? "Your card is still processing. Please wait a moment and try again."
                    : paymentIntent.status === "requires_payment_method"
                        ? "Your card was declined. Please try another card."
                        : `Payment did not complete. Current status: ${paymentIntent.status}.`;
            onError(statusMessage);
            setIsSubmitting(false);
            return;
        }

        try {
            await confirmLeaseReservationPayment(paymentIntent.id);
            onSuccess();
        } catch (confirmError: any) {
            console.error("Failed to confirm payment with backend", confirmError);
            onError(confirmError?.message || "Payment completed but backend confirmation failed.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                Card payment only. Enter your debit or credit card details below.
            </div>
            <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                <div className="space-y-2">
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-500">Card number</div>
                    <div className="rounded-md border border-gray-200 bg-white px-3 py-3">
                        <CardNumberElement
                            options={{
                                style: {
                                    base: {
                                        fontSize: "16px",
                                        color: "#111827",
                                        fontFamily: "Arial, sans-serif",
                                        "::placeholder": {
                                            color: "#9CA3AF",
                                        },
                                    },
                                    invalid: {
                                        color: "#DC2626",
                                    },
                                },
                            }}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">Expiry date</div>
                        <div className="rounded-md border border-gray-200 bg-white px-3 py-3">
                            <CardExpiryElement
                                options={{
                                    style: {
                                        base: {
                                            fontSize: "16px",
                                            color: "#111827",
                                            fontFamily: "Arial, sans-serif",
                                            "::placeholder": {
                                                color: "#9CA3AF",
                                            },
                                        },
                                        invalid: {
                                            color: "#DC2626",
                                        },
                                    },
                                }}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">CVC</div>
                        <div className="rounded-md border border-gray-200 bg-white px-3 py-3">
                            <CardCvcElement
                                options={{
                                    style: {
                                        base: {
                                            fontSize: "16px",
                                            color: "#111827",
                                            fontFamily: "Arial, sans-serif",
                                            "::placeholder": {
                                                color: "#9CA3AF",
                                            },
                                        },
                                        invalid: {
                                            color: "#DC2626",
                                        },
                                    },
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <button
                type="submit"
                disabled={!stripe || !elements || isSubmitting}
                className={`w-full py-3 rounded-md text-white font-medium ${!stripe || !elements || isSubmitting ? "bg-gray-300 cursor-not-allowed" : "bg-[#7800B0] hover:bg-[#620091]"}`}
            >
                {isSubmitting ? "Processing payment..." : `Pay ${amountLabel}`}
            </button>
        </form>
    );
}
