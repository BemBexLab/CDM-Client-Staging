"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import ContactDealer from "./ContactDealer";
import {
  CalendarDays,
  CarFront,
  CircleDollarSign,
  MapPin,
  Phone,
} from "lucide-react";

const bulletListClassName =
  "grid grid-cols-1 gap-x-6 gap-y-2 text-sm leading-5 text-[#626262] sm:grid-cols-2 lg:gap-x-10";

const requestSteps = [
  {
    title: "Build your deal",
    description:
      "Find financing options, value your trade-in, and choose service and protection plans.",
    icon: CircleDollarSign,
  },
  {
    title: "Reserve your car",
    description: "Confirm your reservation with a refundable deposit.",
    icon: CarFront,
  },
  {
    title: "Choose a pick up time",
    description: "Schedule a time to get your new car at the dealership.",
    icon: CalendarDays,
  },
];

type DetailDescriptionProps = {
  car?: any | null;
};

type DetailItem = {
  label: string;
  value: string | number | null | undefined;
};

function formatValue(value: string | number | null | undefined, fallback = "Not available") {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "number") return new Intl.NumberFormat("en-US").format(value);
  return value;
}

function buildDetailSections(car?: any | null) {
  const locationSection: DetailItem[] = [
    { label: "City", value: car?.locationCity },
    { label: "State", value: car?.locationState },
    { label: "Country", value: car?.locationCountry },
    { label: "Address", value: car?.address },
    { label: "Postal Code", value: car?.zip },
  ];

  const overviewSection: DetailItem[] = [
    { label: "Make", value: car?.make },
    { label: "Model", value: car?.model },
    { label: "Year", value: car?.year },
    { label: "Trim", value: car?.trim },
    { label: "Type", value: car?.type },
    { label: "Mileage", value: car?.mileage ? `${new Intl.NumberFormat("en-US").format(car.mileage)} mi` : undefined },
    { label: "Condition", value: car?.condition },
    { label: "VIN", value: car?.vin },
    { label: "Stock number", value: car?.stockNumber },
    { label: "Exterior color", value: car?.exteriorColor },
    { label: "Interior color", value: car?.interiorColor },
  ];

  const fuelEconomySection: DetailItem[] = [
    { label: "Fuel type", value: car?.fuelType },
    { label: "Engine", value: car?.engine },
    { label: "Transmission", value: car?.transmission },
  ];

  const performanceSection: DetailItem[] = [
    { label: "Horsepower", value: car?.horsepower },
    { label: "Drivetrain", value: car?.drivetrain },
  ];

  return [
    { heading: "Location:", items: locationSection },
    { heading: "Overview", items: overviewSection },
    { heading: "Fuel Economy", items: fuelEconomySection },
    // { heading: "Performance", items: performanceSection },
  ];
}

const CREDIT_SCORE_OPTIONS = [
  "Rebuilding (640)",
  "Fair (641-699)",
  "Good (700-749)",
  "Excellent (750-850)",
];

const LOAN_TERM_OPTIONS = ["36", "48", "60", "72"];

const CREDIT_SCORE_TO_APR: Record<string, number> = {
  "Rebuilding (640)": 18.0,
  "Fair (641-699)": 12.5,
  "Good (700-749)": 8.0,
  "Excellent (750-850)": 5.5,
};

function EstimateMonthlyPlan({ car }: { car?: any | null }) {
  const [vehiclePrice, setVehiclePrice] = useState(
    `$${((car?.price as number) || 0).toLocaleString()}`
  );
  const [downPayment, setDownPayment] = useState("$2,350");
  const [loanTerm, setLoanTerm] = useState("72");
  const [creditScore, setCreditScore] = useState("Excellent (750-850)");
  const [aprPercent, setAprPercent] = useState("5.5");
  const [postcode, setPostcode] = useState("");
  const [taxAmount, setTaxAmount] = useState(0);
  const [loadingTax, setLoadingTax] = useState(false);
  const [taxError, setTaxError] = useState<string | null>(null);
  const [showDealerForm, setShowDealerForm] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const parseCurrency = (val: string) => {
    const n = parseFloat(val.replace(/[^0-9.-]+/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  useEffect(() => {
    setVehiclePrice(`$${((car?.price as number) || 0).toLocaleString()}`);
  }, [car?.price]);

  useEffect(() => {
    setAprPercent(String(CREDIT_SCORE_TO_APR[creditScore] ?? 5.5));
  }, [creditScore]);

  useEffect(() => {
    const fetchTax = async () => {
      const zip = postcode.trim();
      if (zip.length < 5) {
        setTaxAmount(0);
        setTaxError(null);
        return;
      }

      const price = parseCurrency(vehiclePrice);
      const apiKey = process.env.NEXT_PUBLIC_API_NINJAS_KEY || "";
      if (!price || !apiKey) {
        setTaxAmount(0);
        setTaxError(!apiKey ? "Missing API key" : null);
        return;
      }

      setLoadingTax(true);
      setTaxError(null);

      try {
        const res = await fetch(
          `https://api.api-ninjas.com/v1/salestaxcalculator?zip_code=${encodeURIComponent(
            zip
          )}&amount=${encodeURIComponent(String(price))}`,
          { headers: { "X-Api-Key": apiKey } }
        );
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        const data = await res.json();
        const item = Array.isArray(data) ? data[0] : null;
        const tax =
          typeof item?.total_tax === "number"
            ? item.total_tax
            : typeof item?.state_tax === "number"
              ? item.state_tax
              : typeof item?.state_rate === "number"
                ? Math.round(item.state_rate * price * 100) / 100
                : 0;
        setTaxAmount(Number(tax || 0));
      } catch (error: any) {
        setTaxError(String(error?.message || error));
        setTaxAmount(0);
      } finally {
        setLoadingTax(false);
      }
    };

    fetchTax();
  }, [postcode, vehiclePrice]);

  const downPaymentAmount = Math.max(
    0,
    Math.min(parseCurrency(downPayment), parseCurrency(vehiclePrice))
  );
  const apr = (parseFloat(aprPercent) || 0) / 100;
  const months = parseInt(loanTerm, 10) || 0;
  const totalFinanced = Math.max(
    0,
    parseCurrency(vehiclePrice) + taxAmount - downPaymentAmount
  );
  const monthlyRate = apr / 12;
  const monthlyPayment =
    months > 0 && totalFinanced > 0
      ? monthlyRate === 0
        ? totalFinanced / months
        : totalFinanced *
        ((monthlyRate * Math.pow(1 + monthlyRate, months)) /
          (Math.pow(1 + monthlyRate, months) - 1))
      : 0;
  const formattedMonthly = Math.round(Math.max(0, monthlyPayment)).toLocaleString();
  const isPostcodeValid = postcode.trim().length >= 5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    const payload = {
      listingId: car?.id || "",
      dealerId: car?.dealerId || car?.dealer?.id || null,
      name: formData.name,
      email: formData.email,
      phone: formData.phone || null,
      postcode: postcode || null,
      message: formData.message || null,
      carPrice: parseCurrency(vehiclePrice) || 0,
      downPaymentAmount: Number(downPaymentAmount) || 0,
      downPaymentType: "dollar",
      tradeInValue: 0,
      amountOwed: 0,
      loanTermMonths: months,
      creditScoreLabel: creditScore,
      estimatedApr: parseFloat(aprPercent) || 0,
      monthlyPayment: parseFloat(formattedMonthly.replace(/,/g, "")) || 0,
      salesTax: Number(taxAmount) || 0,
      totalPrice: parseCurrency(vehiclePrice) + Number(taxAmount) || 0,
    };

    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "";
      await fetch(`${base}/finance-estimates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      try {
        await fetch("/api/send-lead-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: formData.email,
            name: formData.name,
            phone: formData.phone || null,
            postcode: postcode || null,
            message: formData.message || null,
            listingId: car?.id || null,
            dealerId: car?.dealerId || car?.dealer?.id || null,
            finance: payload,
          }),
        });
      } catch { }

      setSuccessMessage(true);
      setFormData({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => {
        setShowDealerForm(false);
        setSuccessMessage(false);
      }, 2000);
    } catch (error) {
      console.error("Error sending finance estimate", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <div className="rounded-[14px] bg-[#efe3f8] px-4 py-5 sm:px-6">
        <h3 className="text-xl font-semibold text-[#463c4d] sm:text-2xl">
          Estimate Monthly Payment
        </h3>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <span className="text-[52px] font-semibold leading-none tracking-[-0.04em] text-[#7800B0] sm:text-[68px]">
            ${formattedMonthly}
          </span>
          <span className="pb-1 text-sm text-[#5f5566] sm:pb-2 sm:text-lg">
            / month est
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Est. down payment
            </label>
            <input
              type="text"
              value={downPayment}
              onChange={(e) => setDownPayment(e.target.value)}
              className="h-10 w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10 sm:text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Credit score
            </label>
            <select
              value={creditScore}
              onChange={(e) => setCreditScore(e.target.value)}
              className="h-10 w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10 sm:text-base"
            >
              {CREDIT_SCORE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Vehicle Price
            </label>
            <input
              type="text"
              value={vehiclePrice}
              onChange={(e) => setVehiclePrice(e.target.value)}
              className="h-10 w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10 sm:text-base"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Loan term
            </label>
            <select
              value={loanTerm}
              onChange={(e) => setLoanTerm(e.target.value)}
              className="h-10 w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10 sm:text-base"
            >
              {LOAN_TERM_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} months
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Estimated APR
            </label>
            <div className="flex h-10 items-center rounded-full border border-[#d9d1df] bg-white px-4">
              <input
                type="number"
                min="0"
                step="0.1"
                value={aprPercent}
                onChange={(e) => setAprPercent(e.target.value)}
                className="w-full bg-transparent text-sm text-[#2c2430] outline-none sm:text-base"
              />
              <span className="ml-2 text-sm text-[#51475b]">%</span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#51475b] sm:text-base">
              Post code
            </label>
            <input
              type="text"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="Type here"
              className="h-10 w-full rounded-full border border-[#d9d1df] bg-white px-4 text-sm text-[#2c2430] outline-none placeholder:text-[#c0b8c6] focus:border-[#7800B0] focus:ring-2 focus:ring-[#7800B0]/10 sm:text-base"
            />
            <p className="text-xs text-[#6b626f]">
              {loadingTax
                ? "Calculating tax..."
                : taxError
                  ? `Tax lookup error: ${taxError}`
                  : `Est. sales tax: $${(taxAmount || 0).toFixed(0)}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!isPostcodeValid}
          onClick={() => {
            if (isPostcodeValid) setShowDealerForm(true);
          }}
          className={`mt-5 w-full rounded-full bg-linear-to-r from-[#7d12c7] to-[#7800B0] px-4 py-2 text-sm font-medium text-white shadow-[0_10px_18px_rgba(127,18,200,0.2)] sm:text-base ${!isPostcodeValid ? "cursor-not-allowed opacity-50" : ""
            }`}
        >
          Send Estimate To Dealer
        </button>
      </div>

      {showDealerForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4"
          onClick={() => setShowDealerForm(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Send to Dealer</h3>
              <button
                type="button"
                onClick={() => setShowDealerForm(false)}
                className="text-xl text-gray-500"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Name *"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
              />
              <input
                type="email"
                required
                placeholder="Email *"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
              />
              <textarea
                rows={3}
                placeholder="Message"
                value={formData.message}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, message: e.target.value }))
                }
                className="w-full rounded-xl border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
              />

              {successMessage && (
                <p className="text-center font-medium text-green-600">
                  Your request has been submitted. We will contact you soon.
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                className={`w-full rounded-full bg-[#7800B0] px-4 py-2.5 text-sm font-semibold text-white ${isSending ? "cursor-not-allowed opacity-70" : "hover:bg-[#5e0093]"
                  }`}
              >
                {isSending ? "Sending..." : "Send Estimate"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

const DetailDescription = ({ car }: DetailDescriptionProps) => {
  const [expandDescription, setExpandDescription] = useState(false);
  const router = useRouter();

  const detailSections = buildDetailSections(car);
  const dealerName = car?.dealer?.name ?? "Dealer Center";
  const dealerPhone = car?.dealer?.phone ?? "";
  const dealerFakePhone =
    (car?.dealer?.fakePhone ?? car?.dealer?.fake_phone) ?? "";
  const dealerContactPhone = dealerFakePhone || dealerPhone || "(0) 123-4567";
  const dealerImage =
    car?.dealer?.profile_picture ??
    car?.dealer?.profilePicture ??
    "/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.webp";
  const dealerAddress =
    car?.dealer?.address ||
    car?.dealer?.adress ||
    car?.location ||
    "Dealer location";
  const dealerProfileId = car?.dealer?.id || car?.dealerId;

  // Handle description text truncation
  const fullDescription = car?.description ||
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley.";
  const isLongDescription = fullDescription.length > 350;
  const displayedDescription = expandDescription
    ? fullDescription
    : fullDescription.slice(0, 350) + (isLongDescription ? "..." : "");

  return (
    <section className="relative z-10 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto grid w-full max-w-[1240px] gap-10 lg:grid-cols-[minmax(0,1fr)_520px] lg:items-start lg:gap-16">
        <div className="w-full min-w-0 max-w-[560px] text-[#302b36]">
          <div className="border-b border-[#ddd6e1] pb-6">
            <h2 className="text-2xl font-semibold leading-tight text-[#2b2531] sm:text-3xl sm:leading-none">
              Description:
            </h2>
            <div className="mt-3 max-w-[500px] space-y-1 text-sm leading-6 text-[#626262] sm:text-base">
              <p>{displayedDescription}</p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setExpandDescription(!expandDescription)}
                  className="text-[#7800B0] font-semibold hover:underline mt-2"
                >
                  {expandDescription ? "See less" : "See more"}
                </button>
              )}
            </div>
          </div>

          {detailSections.map((section) => (
            <div
              key={section.heading}
              className="border-b border-[#ddd6e1] py-6"
            >
              <h3 className="text-xl font-semibold leading-tight text-[#2b2531] sm:text-2xl sm:leading-none">
                {section.heading}
              </h3>
              <ul className={`${bulletListClassName} mt-4 max-w-[620px]`}>
                {section.items.map((item) => (
                  <li
                    key={`${section.heading}-${item.label}`}
                    className="flex items-start gap-1.5"
                  >
                    <span className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#7800B0] sm:h-1.5 sm:w-1.5" />
                    <span>
                      <span className="font-semibold text-[#7800B0]">
                        {item.label}:
                      </span>{" "}
                      <span className="text-sm text-[#626262] sm:text-base">
                        {formatValue(item.value)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="pt-8">
            <div className="w-full max-w-[520px] rounded-[10px] bg-[#efe3f8] px-4 py-5 sm:px-6">
              <h3 className="text-center text-xl font-semibold text-[#2b2531] sm:text-2xl">
                Request Information
              </h3>

              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  className="w-full rounded-full bg-linear-to-r from-[#7d12c7] to-[#7800B0] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_18px_rgba(127,18,200,0.2)] sm:text-lg"
                >
                  Check Availability
                </button>

                <button
                  type="button"
                  className="w-full rounded-full border border-[#7800B0] bg-transparent px-4 py-2 text-sm font-semibold text-[#7800B0] sm:text-lg"
                >
                  See finance &amp; trade-in options
                </button>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-sm font-semibold text-[#4f4657] sm:text-base">
                  <Phone className="h-4 w-4 text-[#4f4657]" />
                  <span className="text-center">Call (0) 123-4567</span>
                </div>
              </div>
            </div>

            <div className="max-w-[520px] pt-7">
              <h3 className="text-xl font-semibold text-[#2b2531] sm:text-2xl">
                Ready To Buy? Here&apos;s How It Works.
              </h3>

              <div className="mt-5 space-y-5">
                {requestSteps.map((step) => {
                  const Icon = step.icon;

                  return (
                    <div key={step.title} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7800B0] text-white sm:h-12 sm:w-12">
                        <Icon className="h-5 w-5 sm:h-8 sm:w-8" />
                      </div>
                      <div className="min-w-0 pt-0.5">
                        <h4 className="text-base font-semibold text-[#7800B0] sm:text-lg">
                          {step.title}
                        </h4>
                        <p className="max-w-[490px] text-sm leading-5 text-[#6b626f] sm:text-base">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="max-w-[520px] pt-10">
              <EstimateMonthlyPlan car={car} />

              <div className="pt-8">
                <h3 className="text-2xl font-semibold text-[#2b2531] sm:text-[30px]">
                  Dealer
                </h3>

                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="relative h-[92px] w-[92px] overflow-hidden rounded-full bg-[#ded6e4] sm:h-[108px] sm:w-[108px]">
                    <Image
                      src={dealerImage}
                      alt="Dealer profile"
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 92px, 108px"
                    />
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-xl font-semibold text-[#2b2531] sm:text-[22px]">
                      {dealerName}
                    </h4>

                    <div className="mt-3 space-y-2 text-sm text-[#6b626f] sm:text-base">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7800B0] text-white sm:h-7 sm:w-7">
                          <Phone className="h-3 w-3 sm:h-4 sm:w-4" />
                        </span>
                        <span>{dealerContactPhone}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7800B0] text-white sm:h-7 sm:w-7">
                          <MapPin className="h-3 w-3 sm:h-4 sm:w-4" />
                        </span>
                        <span className="min-w-0 wrap-break-word">{dealerAddress}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (dealerProfileId) {
                          router.push(`/dealer-profile/${dealerProfileId}`);
                        }
                      }}
                      disabled={!dealerProfileId}
                      className="mt-5 rounded-full bg-linear-to-r from-[#7d12c7] to-[#7800B0] px-6 py-2 text-sm font-medium text-white shadow-[0_10px_18px_rgba(127,18,200,0.2)] sm:px-7 sm:text-base"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full lg:sticky lg:top-6 lg:self-start lg:pt-0.5">
          <ContactDealer car={car} />
        </div>
      </div>

      <div className="mx-auto mt-12 w-full max-w-7xl">
        <div className="relative z-20 mb-[-50px] overflow-hidden rounded-[14px] bg-[#efe3f8] px-4 py-6 shadow-[0_16px_36px_rgba(93,34,136,0.12)] sm:px-8 sm:py-8 lg:px-16">
          <h3 className="text-center text-2xl font-semibold leading-tight text-[#2d2932] sm:text-[30px] lg:text-[34px]">
            Notify Me Of New Listings{" "}
            <span className="text-[#7800B0]">Like This One</span>
          </h3>

          <div className="mx-auto mt-6 flex w-full max-w-[860px] flex-col gap-3 sm:gap-0 md:flex-row md:overflow-hidden md:rounded-full md:bg-white md:shadow-[0_8px_20px_rgba(93,34,136,0.08)]">
            <input
              type="text"
              placeholder="Send Estimate To Dealer"
              className="h-[52px] w-full rounded-full bg-white px-5 text-sm text-[#3a3441] shadow-[0_8px_20px_rgba(93,34,136,0.08)] outline-none placeholder:text-[#8e8596] md:flex-1 md:rounded-none md:shadow-none md:text-base lg:text-lg"
            />
            <button
              type="button"
              className="h-[52px] w-full rounded-full bg-linear-to-r from-[#7d12c7] to-[#7800B0] px-8 text-sm font-medium text-white shadow-[0_8px_20px_rgba(93,34,136,0.12)] md:min-w-[190px] md:w-auto md:rounded-none md:shadow-none md:text-base lg:text-lg"
            >
              Email Me
            </button>
          </div>

          <p className="mt-4 text-center text-xs leading-5 text-[#8b8194] sm:text-sm">
            By clicking "Email me," you agree to our Privacy Policy and Terms
            of Use.
          </p>
        </div>
      </div>
    </section>
  );
};

export default DetailDescription;
