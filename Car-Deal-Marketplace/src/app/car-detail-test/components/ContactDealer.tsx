import React, { useState } from "react";
import { createLead } from "@/lib/api";

const inputClassName =
  "h-[37px] w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none transition placeholder:text-[#c0b8c6] focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10";

type ContactDealerProps = { car?: any | null };

const ContactDealer = ({ car }: ContactDealerProps) => {
  const [form, setForm] = useState({ name: "", email: "", postcode: "", phone: "", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setSuccess(null);
    setError(null);

    try {
      const listingId = String(car?.id || "");
      const dealerId = String(car?.dealerId || car?.dealer?.id || "");

      if (!listingId || !dealerId) {
        throw new Error("Listing details are missing. Please refresh the page and try again.");
      }

      const payload: any = {
        to: form.email,
        name: form.name,
        phone: form.phone || null,
        postcode: form.postcode || null,
        message: form.message || null,
        listingId,
        dealerId,
      };

      await createLead({
        email: form.email,
        name: form.name,
        phone: form.phone || undefined,
        postCode: form.postcode || undefined,
        message: form.message || undefined,
        listingId,
        dealerId,
      });

      const res = await fetch('/api/send-lead-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json?.ok) throw new Error(json?.error || 'Failed to send');

      setSuccess('Your message was sent. You will receive a confirmation email shortly.');
      setForm({ name: '', email: '', postcode: '', phone: '', message: '' });
    } catch (err: any) {
      console.error('ContactDealer submit error', err);
      setError(err?.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="w-full max-w-[490px] rounded-[18px] border border-[#e9e1ee] bg-[#f7f3f8] px-5 py-6 shadow-[0_8px_20px_rgba(63,26,86,0.05)]">
      <div className="mb-4">
        <h2 className="text-3xl font-semibold leading-none text-[#2a2530]">Contact Dealer</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label className="block text-md font-medium text-[#51475b]">Name</label>
          <input type="text" placeholder="Your name here" className={inputClassName} value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
        </div>

        <div className="space-y-1">
          <label className="block text-md font-medium text-[#51475b]">Email</label>
          <input type="email" placeholder="Your Email here" className={inputClassName} value={form.email} onChange={(e) => handleChange('email', e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="block text-md font-medium text-[#51475b]">Post Code</label>
            <input type="text" placeholder="Type here" className={inputClassName} value={form.postcode} onChange={(e) => handleChange('postcode', e.target.value)} />
          </div>

          <div className="space-y-1">
            <label className="block text-md font-medium text-[#51475b]">Phone</label>
            <input type="tel" placeholder="Type here" className={inputClassName} value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-md font-medium text-[#51475b]">Message</label>
          <textarea rows={4} placeholder="Write here..." className="min-h-[52px] w-full resize-none rounded-xs border border-[#d9d1df] bg-white px-4 py-3 text-md text-[#2c2430] outline-none placeholder:text-[#c0b8c6] focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10" value={form.message} onChange={(e) => handleChange('message', e.target.value)} />
        </div>

        {success && <p className="text-sm text-green-600">{success}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" disabled={isSending} className={`mt-1 w-full rounded-full bg-linear-to-r from-[#7c11c8] to-[#8b14d8] py-2 text-lg font-medium text-white shadow-[0_8px_16px_rgba(127,18,200,0.18)] transition hover:brightness-105 ${isSending ? 'opacity-70 cursor-wait' : ''}`}>
          {isSending ? 'Sending...' : 'Submit'}
        </button>
      </form>
    </section>
  );
};

export default ContactDealer;
