import { useState, useEffect } from "react";
import { createLeaseLead, fetchLeaseListingById } from "@/lib/api"; // use lease-specific lead creation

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

const LeadForm = ({ listingId, dealerId, sellerEmail, onClose }: { listingId: string, dealerId?: string | null, sellerEmail?: string | null, onClose: () => void }) => {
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
        const res: any = await fetchLeaseListingById(listingId);
        // API might return the listing directly or wrapped in an object
        const l = res?.listing ?? res;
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
      if (dealerId || listingId) {
        // Use lease-specific lead endpoint; pass address as postcode for compatibility
        await createLeaseLead({ email: email.trim(), phone, name, listingId, dealerId, address: postcode, message });
      }

      // trigger email send (non-blocking) — include both keys to be compatible with different endpoints
      fetch('/api/send-lead-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email.trim(),
          sellerEmail: sellerEmail || undefined,
          name,
          phone,
          postcode,
          postCode: postcode,
          message,
          listingId,
          dealerId,
        }),
      }).catch((e) => console.warn('Failed to send notification emails', e));

      // Send to HubSpot Contact CRM (non-blocking)
      // DISABLED: HubSpot submission disabled per request
      /*
      if (listing) {
        const exteriorColor = listing.exteriorColor || listing.exterior_color;
        const hubspotPayload = {
          properties: {
            email: email.trim() || undefined,
            phone: phone || undefined,
            firstname: name || undefined,
            lastname: "",
            condition: listing.condition || undefined,
            exterior_color: exteriorColor || undefined,
            mileage: listing.mileage || undefined,
            seller_notes: message || undefined,
            vehicle_make: listing.make || undefined,
            vehicle_model: listing.model || undefined,
            vehicle_year: listing.year?.toString() || undefined,
            vin: listing.vin || undefined,
            zipcode: postcode || undefined,
          },
        };

        fetch('/api/send-to-hubspot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(hubspotPayload),
        }).catch((e) => console.warn('Failed to send data to HubSpot', e));
      }
      */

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
