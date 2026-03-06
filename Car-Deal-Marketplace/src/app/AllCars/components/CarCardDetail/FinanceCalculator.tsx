// components/EstimatedFinancing.tsx
'use client';

import { useState, useEffect } from 'react';

interface Car {
  id?: string;
  price: number;
  dealer?: {
    id?: string;
  };
}

interface EstimatedFinancingProps {
  car: Car;
}

const EstimatedFinancing: React.FC<EstimatedFinancingProps> = ({ car }) => {
  // Vehicle & down payment (match Home EstimateBudget UI)
  const [vehiclePrice, setVehiclePrice] = useState<string>(`$${(car.price || 0).toLocaleString()}`);
  const [downPayment, setDownPayment] = useState<string>('$2,350');
  // removed trade-in owed input

  // Loan term & credit score
  const [loanTerm, setLoanTerm] = useState<string>('48');
  const [creditScore, setCreditScore] = useState<string>('Excellent (750-850)');

  // APR state — no "edited" flag
  const [aprPercent, setAprPercent] = useState<string>('5.5');

  // APR defaults by credit score label
  const CREDIT_SCORE_TO_APR: Record<string, number> = {
    'Rebuilding (640)': 18.0,
    'Fair (641-699)': 12.5,
    'Good (700-749)': 8.0,
    'Excellent (750-850)': 5.5,
  };

  // ALWAYS update APR when credit score changes
  useEffect(() => {
    const defaultApr = CREDIT_SCORE_TO_APR[creditScore] ?? 5.5;
    setAprPercent(String(defaultApr));
  }, [creditScore]);

  // Toggle for cost breakdown
  const [showBreakdown, setShowBreakdown] = useState<boolean>(false);

  // Modal & Form state
  const [showDealerForm, setShowDealerForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    postcode: '',
  });
  const [isSending, setIsSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  // Tax lookup state
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [loadingTax, setLoadingTax] = useState<boolean>(false);
  const [taxError, setTaxError] = useState<string | null>(null);

  // Parse currency helper
  const parseCurrency = (val: string) => {
    if (!val) return 0;
    const n = parseFloat(val.toString().replace(/[^0-9.-]+/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  // Keep vehiclePrice in sync if car.price changes
  useEffect(() => {
    if (car.price) setVehiclePrice(`$${car.price.toLocaleString()}`);
  }, [car.price]);

  // Form handlers
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle APR input change — no tracking of manual edits
  const handleAprChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAprPercent(e.target.value);
  };

  // Derived down payment amount is computed later from `downPayment` string input

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    const aprValue = parseFloat(aprPercent) || 0;
    const monthlyPaymentValue = parseFloat(formattedMonthly.replace(/,/g, '')) || 0;

    const payload = {
      listingId: (car as any)?.id || '',
      dealerId: (car as any)?.dealer?.id || null,
      name: formData.name,
      email: formData.email,
      phone: formData.phone || null,
      postcode: formData.postcode || null,
      message: formData.message || null,
      carPrice: parseCurrency(vehiclePrice) || 0,
      downPaymentAmount: Number(downPaymentAmount) || 0,
      downPaymentType: 'dollar',
      // include removed trade-in fields as empty values for backend compatibility
      tradeInValue: 0,
      amountOwed: 0,
      loanTermMonths: parseInt(loanTerm) || 0,
      creditScoreLabel: creditScore,
      estimatedApr: aprValue,
      monthlyPayment: monthlyPaymentValue,
      salesTax: Number(taxAmount) || 0,
      totalPrice: parseCurrency(vehiclePrice) + Number(taxAmount) || 0,
    };

    try {
      const base = process.env.NEXT_PUBLIC_API_URL || '';
      console.log('Submitting finance payload to', `${base}/finance-estimates`, payload);
      const res = await fetch(`${base}/finance-estimates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const resText = await res.text();
      let resBody: any = resText;
      try {
        resBody = JSON.parse(resText);
      } catch (e) {
        // keep raw text
      }

      if (!res.ok) {
        console.error('Failed to submit finance estimate', { status: res.status, statusText: res.statusText, body: resBody });
      } else {
        console.log('Finance estimate saved', resBody);

        // Send finance estimate details via email (non-blocking)
        try {
          await fetch('/api/send-lead-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: formData.email,
              name: formData.name,
              phone: formData.phone || null,
              postcode: formData.postcode || null,
              message: formData.message || null,
              listingId: (car as any)?.id || null,
              dealerId: (car as any)?.dealer?.id || null,
              finance: payload,
            }),
          });
        } catch (e) {
          console.warn('Failed to send finance notification emails', e);
        }
      }
    } catch (err) {
      console.error('Error sending finance estimate', err);
    } finally {
      setIsSending(false);

      // Show success message
      setSuccessMessage(true);
      setFormData((prev) => ({ ...prev, name: '', email: '', phone: '', message: '' }));

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowDealerForm(false);
        setSuccessMessage(false);
      }, 2000);
    }
  };

  // Format helper text amount (use parsed down payment)
  const downPaymentAmount = Math.max(0, Math.min(parseCurrency(downPayment), Number(car.price) || 0));
  const formattedDown = Math.round(downPaymentAmount).toLocaleString();

  // Monthly payment calculation
  // totalFinanced = vehiclePrice + tax - downPayment
  let totalFinanced = parseCurrency(vehiclePrice || '') + Number(taxAmount || 0) - downPaymentAmount;
  totalFinanced = Math.max(0, totalFinanced);

  const apr = parseFloat(aprPercent) / 100 || 0;
  const months = parseInt(loanTerm) || 0;
  const monthlyRate = apr / 12;
  let monthlyPayment = 0;
  if (months > 0 && totalFinanced > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = totalFinanced / months;
    } else {
      monthlyPayment =
        totalFinanced *
        (monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);
    }
    monthlyPayment = Math.max(0, monthlyPayment);
  }

  const formattedMonthly = Math.round(monthlyPayment).toLocaleString();

  // Postcode validity
  const isPostcodeValid = formData.postcode?.trim().length >= 5;

  // Fetch tax when postcode or vehicle price changes
  useEffect(() => {
    const fetchTax = async () => {
      const zip = formData.postcode?.trim();
      if (!zip || zip.length < 5) {
        setTaxAmount(0);
        setTaxError(null);
        return;
      }

      const price = parseCurrency(vehiclePrice || '') || 0;
      if (price <= 0) {
        setTaxAmount(0);
        return;
      }

      const apiKey = process.env.NEXT_PUBLIC_API_NINJAS_KEY || '';
      if (!apiKey) {
        setTaxError('Missing API key (set NEXT_PUBLIC_API_NINJAS_KEY)');
        setTaxAmount(0);
        return;
      }

      setLoadingTax(true);
      setTaxError(null);

      try {
        const url = `https://api.api-ninjas.com/v1/salestaxcalculator?zip_code=${encodeURIComponent(zip)}&amount=${encodeURIComponent(String(price))}`;
        const res = await fetch(url, { headers: { 'X-Api-Key': apiKey } });
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        const data = await res.json();

        if (!Array.isArray(data) || !data[0]) {
          setTaxAmount(0);
          setTaxError('Unexpected tax response');
          return;
        }

        const item = data[0] as any;
        let tax = 0;

        if (typeof item.total_tax === 'number') tax = item.total_tax;
        else if (typeof item.state_tax === 'number') tax = item.state_tax;
        else if (typeof item.state_rate === 'number') tax = Math.round(item.state_rate * price * 100) / 100;
        else tax = 0;

        setTaxAmount(Number(tax || 0));
      } catch (err: any) {
        setTaxError(String(err?.message || err));
        setTaxAmount(0);
      } finally {
        setLoadingTax(false);
      }
    };

    fetchTax();
  }, [formData.postcode, vehiclePrice]);

  return (
    <div className="mx-auto mt-12 space-y-8">
      <h2 className="font-semibold text-2xl mb-6">Estimate monthly payment</h2>

      {/* Estimated Payment Card */}
      <div className="bg-[#EFE3F5] rounded-xl p-4 md:p-6">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-5xl md:text-6xl font-bold text-[#7800B0]">${formattedMonthly}</span>
          <span className="text-sm md:text-base text-black font-medium">/mo est</span>
        </div>
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="text-xs text-[#7800B0] font-bold flex items-center gap-1"
        >
          {showBreakdown ? 'Hide cost breakdown ↑' : 'Show cost breakdown ↓'}
        </button>
      </div>

      {/* Cost Breakdown Section */}
      {showBreakdown && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
          {/* Vehicle Section */}
          <div>
            <h3 className="font-semibold text-sm mb-3">Vehicle</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Car price</span>
                <span>${car.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. sales tax</span>
                <span>
                  {loadingTax
                    ? 'Calculating...'
                    : taxError
                      ? '—'
                      : `$${(taxAmount || 0).toFixed(0)}`}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Est. total vehicle cost</span>
                <span>${(car.price + (taxAmount || 0)).toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Down Payment Section (no trade-in) */}
          <div>
            <h3 className="font-semibold text-sm mb-3">Down payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Down payment</span>
                <span>-${downPaymentAmount.toFixed(0)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Est. cost adjustments</span>
                <span>-${downPaymentAmount.toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Financing Section */}
          <div>
            <h3 className="font-semibold text-sm mb-3">Financing</h3>
            <div className="space-y-2 text-sm">
              {/* <div className="flex justify-between">
                <span>Total amount financed</span>
                <span>${totalFinanced.toFixed(0)}</span>
              </div> */}
              <div className="flex justify-between">
                <span>Estimated APR</span>
                <span>{parseFloat(aprPercent || '0').toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Loan Term</span>
                <span>{loanTerm} months</span>
              </div>
              {/* <div className="flex justify-between">
                <span>Est. total interest</span>
                <span>${Math.max(0, (monthlyPayment * months - totalFinanced)).toFixed(0)}</span>
              </div> */}
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Est. monthly payment</span>
                <span>${formattedMonthly}/mo</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle price + Down payment + Credit score (Home-style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500 mb-1">Est. down payment</p>
          <input
            type="text"
            value={downPayment}
            onChange={(e) => setDownPayment(e.target.value)}
            placeholder="$0"
            className="w-full bg-white px-4 py-2 rounded-full focus:outline-none text-black border border-gray-300"
          />
        </div>

        <div>
          <p className="text-sm text-gray-500 mb-1">Credit score</p>
          <select
            value={creditScore}
            onChange={(e) => setCreditScore(e.target.value)}
            className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none"
          >
            <option value="Rebuilding (640)">Rebuilding &lt;640</option>
            <option value="Fair (641-699)">Fair 641-699</option>
            <option value="Good (700-749)">Good 700-749</option>
            <option value="Excellent (750-850)">Excellent 750-850</option>
          </select>
        </div>
      </div>

      {/* Vehicle price (Home-style) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500 mb-1">Vehicle Price</p>
          <input
            type="text"
            value={vehiclePrice}
            onChange={(e) => setVehiclePrice(e.target.value)}
            placeholder="$0"
            className="w-full bg-white px-4 py-2 rounded-full focus:outline-none text-black border border-gray-300"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Loan term</label>
          <select
            value={loanTerm}
            onChange={(e) => setLoanTerm(e.target.value)}
            className="w-full bg-white border border-[#7800B0] rounded-full px-4 py-2 text-sm focus:outline-none"
          >
            <option value="36">36 months</option>
            <option value="48">48 months</option>
            <option value="60">60 months</option>
            <option value="72">72 months</option>
          </select>
        </div>
        {/* trade-in owed removed */}
      </div>

      {/* Loan Term & Estimated APR (side-by-side) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div>
          <label className="block text-sm font-semibold mb-2">Estimated APR</label>
          <div className="flex items-center bg-white border border-gray-300 rounded-full px-4 py-2">
            <input
              type="number"
              min="0"
              step="0.1"
              value={aprPercent}
              onChange={handleAprChange}
              className="w-full bg-transparent outline-none text-black text-sm"
            />
            <span className="ml-2 text-sm">%</span>
          </div>
        </div>
        <div className="">
          <label className="block text-sm font-semibold mb-2">Post code</label>
          <div className="flex items-center bg-white border border-gray-300 rounded-full px-4 py-2">
            <input
              type="text"
              name="postcode"
              value={formData.postcode}
              onChange={handleFormChange}
              required
              aria-required="true"
              className="w-full bg-transparent outline-none text-black text-sm"
              placeholder="90210"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {loadingTax ? 'Calculating tax...' : taxError ? `Tax lookup error: ${taxError}` : `Est. sales tax: $${(taxAmount || 0).toFixed(0)}`}
          </p>
        </div>
      </div>

      {/* Postcode (used for tax lookup) */}


      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => { if (isPostcodeValid) setShowDealerForm(true); }}
          disabled={!isPostcodeValid}
          aria-disabled={!isPostcodeValid}
          title={!isPostcodeValid ? 'Enter postcode to enable' : 'Send estimate to dealer'}
          className={`bg-[#7800B0] ${isPostcodeValid ? 'hover:bg-[#5e0093]' : ''} text-white text-sm font-semibold px-6 py-3 rounded-full w-full ${!isPostcodeValid ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          Send estimate to dealer
        </button>

      </div>

      {/* Helper Text Below Buttons */}
      <div className="flex justify-between text-xs text-gray-600 mt-2">
        <span>Work with the dealer to finalize your payment</span>
        <span>See personalized rates with no credit impact</span>
      </div>

      {/* Pre-qual Notice */}
      <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 mt-4">
        <div className="flex items-start gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-gray-500 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm text-gray-700">
            Pre-qualified financing not available for this vehicle. You can still get pre-qualified first then shop for other vehicles afterwards.
          </p>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <p className="text-xs text-[#626262] mt-6">
        *Estimated payments are for informational purposes only. They exclude title and registration fees and may not account for all dealer charges and governmental fees. And do not represent a financing offer or guarantee of credit from the seller.
      </p>

      {/* Dealer Contact Modal */}
      {showDealerForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-white/50"
          onClick={() => setShowDealerForm(false)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-md p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Send to Dealer</h3>
              <button
                onClick={() => setShowDealerForm(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">
                  Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                  className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  className="w-full bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1 text-gray-700">
                  Message (optional)
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleFormChange}
                  rows={3}
                  className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:border-transparent"
                />
              </div>

              {successMessage && (
                <p className="text-green-600 font-medium text-center">
                  Your request has been submitted. We will contact you soon.
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                aria-busy={isSending}
                className={`w-full bg-[#7800B0] text-white text-sm font-semibold px-4 py-2.5 rounded-full ${isSending ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#5e0093]'}`}
              >
                {isSending ? 'Sending...' : 'Send Estimate'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EstimatedFinancing;