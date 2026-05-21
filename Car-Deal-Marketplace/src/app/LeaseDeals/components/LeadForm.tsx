import { useState, useEffect } from "react";
import { createLead, createLeaseLead, fetchListingById, fetchLeaseListingById } from "@/lib/api"; // use listing lead creation

interface ListingData {
    id?: string;
    year?: number;
    make?: string;
    model?: string;
    condition?: string;
    exteriorColor?: string;
    exterior_color?: string;
    mileage?: number;
    vin?: string;
    [key: string]: any;
}

const LeadForm = ({ listingId, dealerId, brokerId, sellerEmail, onClose }: { listingId: string, dealerId?: string | null, brokerId?: string | null, sellerEmail?: string | null, onClose: () => void }) => {
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [name, setName] = useState("");
    const [postcode, setPostcode] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [listingTitle, setListingTitle] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState(false);
    const [listing, setListing] = useState<ListingData | null>(null);

    useEffect(() => {
        let mounted = true;
        if (!listingId) return;
        (async () => {
            try {
                // Try fetching as a regular listing first, then fall back to lease listing
                let l: any = null;
                try {
                    const res: any = await fetchListingById(listingId);
                    l = res?.listing ?? res;
                } catch (e) {
                    try {
                        const res2: any = await fetchLeaseListingById(listingId);
                        l = res2?.listing ?? res2;
                    } catch (e2) {
                        console.warn('Failed to fetch listing (regular or lease)', e, e2);
                    }
                }

                if (!mounted || !l) return;
                setListing(l);
                const title = `${l.year ?? ""} ${l.make ?? ""} ${l.model ?? ""}`.trim();
                setListingTitle(title);
            } catch (err) {
                console.warn("Failed to load listing title", err);
            }
        })();
        return () => {
            mounted = false;
        };
    }, [listingId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if ((dealerId || brokerId) || listingId) {
                // Determine dealerId/brokerId: prefer props, otherwise use listing data
                const resolvedDealerId = dealerId || (listing && ((listing as any).dealer && ((listing as any).dealer.id || (listing as any).dealerId) || (listing as any).dealerId));
                const resolvedBrokerId = brokerId || (listing && ((listing as any).broker && ((listing as any).broker.id || (listing as any).brokerId) || (listing as any).brokerId));
                if (!resolvedDealerId && !resolvedBrokerId) {
                    alert('Seller/dealer/broker not found for this listing. Please try again or contact support.');
                    setIsSubmitting(false);
                    return;
                }
                const finalDealerId = resolvedDealerId || resolvedBrokerId;

                // Detect if this is a lease listing by checking for lease-specific properties
                const isLeaseListing = listing && (
                    (listing as any).leaseTermMonths !== undefined ||
                    (listing as any).dueAtSigning !== undefined ||
                    (listing as any).mileagePerYear !== undefined
                );

                // Use appropriate lead endpoint based on listing type
                if (isLeaseListing) {
                    // For broker listings, don't send dealerId - let backend get brokerId from listing
                    const isOwnerBroker = !finalDealerId || resolvedBrokerId === finalDealerId;
                    await createLeaseLead({
                        email: email.trim(),
                        phone,
                        name,
                        listingId,
                        dealerId: isOwnerBroker ? undefined : finalDealerId,
                        address: postcode,
                        message
                    });
                } else {
                    await createLead({
                        email: email.trim(),
                        phone,
                        name,
                        listingId,
                        dealerId: finalDealerId,
                        postCode: postcode,
                        message
                    });
                }

                // SMTP notification to dealer/broker intentionally disabled for LeaseDeals.
                // Previously this sent POST to `/api/send-lead-email` which emailed dealers/brokers.
                // Keep this disabled to avoid sending emails to dealers/brokers from lease inquiries.

                // Send to HubSpot Contact CRM (non-blocking)
                try {
                    if (listing) {
                        const exteriorColor = (listing as any).exteriorColor || (listing as any).exterior_color;
                        const hubspotPayload = {
                            properties: {
                                email: email.trim() || undefined,
                                phone: phone || undefined,
                                firstname: name || undefined,
                                lastname: "",
                                condition: (listing as any).condition || undefined,
                                exterior_color: exteriorColor || undefined,
                                mileage: (listing as any).mileage || undefined,
                                seller_notes: message || undefined,
                                vehicle_make: (listing as any).make || undefined,
                                vehicle_model: (listing as any).model || undefined,
                                vehicle_year: (listing as any).year?.toString() || undefined,
                                vin: (listing as any).vin || undefined,
                                zipcode: postcode || undefined,
                            },
                        };

                        await fetch('/api/send-to-hubspot', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(hubspotPayload),
                        });
                    }
                } catch (e) {
                    console.warn('Failed to send data to HubSpot', e);
                }
            }

            // Show success message
            setSuccessMessage(true);
            // clear fields
            setEmail("");
            setPhone("");
            setName("");
            setPostcode("");
            setMessage("");

            // Close the popup after 2 seconds
            setTimeout(() => {
                onClose();
            }, 2000);
        } catch (err: any) {
            alert(`Error: ${err?.message || String(err)}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-white/50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                <h3 className="text-lg text-[#7800B0] font-bold mb-4">Request Info</h3>
                <h3 className="text-lg text-black font-bold mb-4">{listingTitle}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md text-black"
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full p-2 border border-gray-300 rounded-md text-black"
                    />
                    <input
                        type="text"
                        placeholder="Phone (optional)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md text-black"
                    />
                    <input
                        type="text"
                        placeholder="Postcode (optional)"
                        value={postcode}
                        onChange={(e) => setPostcode(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md text-black"
                    />
                    <textarea
                        placeholder="Message (optional)"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md text-black h-24"
                    />
                    {successMessage && (
                        <p className="text-green-700 bg-green-100 font-medium text-center">
                            Your request has been submitted. We will contact you soon.
                        </p>
                    )}
                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-gray-300 text-gray-700 border-gray-300 py-2 px-4 rounded-md border-2 hover:border-black hover:bg-white transition-all duration-300"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`bg-[#7800B0] border-2 border-[#7800B0] text-white py-2 px-4 hover:bg-white hover:text-[#7800B0] rounded-md transition-all duration-300 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? 'Submitting...' : 'Submit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LeadForm;
