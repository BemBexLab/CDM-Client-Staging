'use client';

import { useEffect, useState } from 'react';

export default function EstimateBudget() {
  const [vehiclePrice, setVehiclePrice] = useState('$27,500');
  const [downPayment, setDownPayment] = useState('$2,350');
  const [loanTerm, setLoanTerm] = useState(60); // months (36,48,60,72)
  const [creditScore, setCreditScore] = useState('Good');

  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
  const [apr, setApr] = useState<number>(9.79);
  const [aprInput, setAprInput] = useState<string>("9.79");

  const [postCode, setPostCode] = useState('');
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [loadingTax, setLoadingTax] = useState<boolean>(false);
  const [taxError, setTaxError] = useState<string | null>(null);

  // Helpers
  const parseCurrency = (val: string) => {
    if (!val) return 0;
    const n = parseFloat(val.toString().replace(/[^0-9.-]+/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  // APR mapping based on credit score
  const aprMap: Record<string, number> = {
    Rebuilding: 18.44,
    Fair: 12.5,
    Good: 9.79,
    Excellent: 6.5,
  };

  // Sync APR input and state whenever credit score changes
  useEffect(() => {
    const mappedApr = aprMap[creditScore] ?? 9.79;
    setApr(mappedApr);
    setAprInput(String(mappedApr));
  }, [creditScore]);

  // Recalculate monthly payment when relevant values change
  useEffect(() => {
    const effectiveApr = parseFloat(aprInput) || 0;
    setApr(effectiveApr);

    const price = parseCurrency(vehiclePrice);
    const down = parseCurrency(downPayment);
    const priceWithTax = price + (taxAmount || 0);
    const principal = Math.max(0, priceWithTax - down);
    const n = Number(loanTerm) || 60;

    if (principal <= 0 || n <= 0) {
      setMonthlyPayment(0);
      return;
    }

    const monthlyRate = effectiveApr / 100 / 12;
    let payment = 0;
    if (monthlyRate === 0) {
      payment = principal / n;
    } else {
      payment = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
    }

    setMonthlyPayment(Math.round(payment));
  }, [vehiclePrice, downPayment, loanTerm, aprInput, taxAmount]);

  // Fetch tax when postcode or vehicle price changes
  useEffect(() => {
    const fetchTax = async () => {
      const zip = postCode?.trim();
      if (!zip || zip.length < 5) {
        setTaxAmount(0);
        setTaxError(null);
        return;
      }

      const price = parseCurrency(vehiclePrice);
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
        // Fixed: removed extra space in URL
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
  }, [postCode, vehiclePrice]);

  return (
    <section className="w-full py-16 px-4 bg-white mt-20 lg:mt-40">
      <div className="max-w-5xl mx-auto text-center">
        {/* Title */}
        <h2 className="text-[36px] md:text-[42px] font-bold text-[#1a1a1a] mb-2">
          Estimate Your Budget
        </h2>
        <div className="w-[240px] border-t-4 border-[#7800B0] mx-auto mb-4" />
        <p className="text-gray-500 text-sm mb-10">
          Then get personalized rates with no impact on your credit score
        </p>

        {/* Estimate Card */}
        <div className="bg-white shadow-sm border border-gray-100 rounded-2xl px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full md:w-auto">
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Est. down payment</p>
              <input
                type="text"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                placeholder="$0"
                className="w-full bg-gray-100 px-4 py-2 rounded-full focus:outline-none text-black"
              />
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Loan term</p>
              <select
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="w-full bg-gray-100 text-black px-4 py-2 rounded-full focus:outline-none"
              >
                <option value={36}>36 months</option>
                <option value={48}>48 months</option>
                <option value={60}>60 months</option>
                <option value={72}>72 months</option>
              </select>
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Vehicle Price</p>
              <input
                type="text"
                value={vehiclePrice}
                onChange={(e) => setVehiclePrice(e.target.value)}
                placeholder="$0"
                className="w-full bg-gray-100 px-4 py-2 rounded-full focus:outline-none text-black"
              />
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Credit score</p>
              <select
                value={creditScore}
                onChange={(e) => setCreditScore(e.target.value)}
                className="w-full bg-gray-100 px-4 py-2 rounded-full focus:outline-none text-black"
              >
                <option value="Rebuilding">Rebuilding &lt;640</option>
                <option value="Fair">Fair 641-699</option>
                <option value="Good">Good 700-749</option>
                <option value="Excellent">Excellent 750-850</option>
              </select>
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Estimated APR</p>
              <input
                type="number"
                min="0"
                step="0.01"
                value={aprInput}
                onChange={(e) => setAprInput(e.target.value)}
                className="w-full bg-gray-100 px-4 py-2 rounded-full focus:outline-none text-black"
              />
            </div>
            <div className="text-left">
              <p className="text-sm text-gray-500 mb-1">Postcode</p>
              <input
                type="text"
                value={postCode}
                onChange={(e) => setPostCode(e.target.value.toUpperCase())}
                placeholder="90210"
                className="w-full bg-gray-100 px-4 py-2 rounded-full focus:outline-none text-black"
              />
            </div>
          </div>

          {/* Amount Display */}
          <div className="w-full md:w-auto">
            <p className="text-[42px] lg:text-[80px] font-bold text-[#7800B0] leading-none">
              {monthlyPayment == null
                ? '$0'
                : new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                }).format(monthlyPayment)}
            </p>
            <p className="text-sm text-gray-500 mt-1">with {apr.toFixed(2)}% APR</p>
            <p className="text-sm text-gray-500 mt-1">
              {loadingTax
                ? 'Calculating tax...'
                : taxError
                  ? `Tax lookup error: ${taxError}`
                  : `Tax: ${new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    maximumFractionDigits: 2,
                  }).format(taxAmount)}`}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Total price:{' '}
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(parseCurrency(vehiclePrice) + (taxAmount || 0))}
            </p>
          </div>
        </div>

        {/* CTA Button */}
        {/* <div className="mt-10">
          <button className="lg:w-1/2 bg-[#7800B0] text-white text-sm font-semibold px-10 py-4 rounded-full hover:bg-transparent transition border hover:border-[#7800B0] hover:text-[#7800B0] duration-300">
            Get pre-qualified
          </button>
        </div> */}
      </div>
    </section>
  );
}