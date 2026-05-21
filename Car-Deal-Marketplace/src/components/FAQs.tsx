"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How does car deal marketplace come up with its car valuations?",
    answer:
      "Car Deal Marketplace uses market data, historical trends, vehicle condition, demand shifts, and comparable listings to estimate valuations as accurately as possible.",
  },
  {
    question: "How accurate are car deal marketplace values?",
    answer:
      "Our values are updated regularly using live market signals, vehicle history patterns, and pricing data to reflect realistic trade-in and private-sale expectations.",
  },
  {
    question: "How to use car deal marketplace vehicle values when buying a car?",
    answer:
      "Compare a seller's asking price to the marketplace value to understand whether the listing is competitive before you commit to a purchase.",
  },
  {
    question: "How to use car deal marketplace vehicle values when selling your car?",
    answer:
      "Use the valuation as a benchmark to price your vehicle competitively and decide whether to sell privately, trade in, or accept an instant offer.",
  },
  {
    question:
      "What's the difference between trade-in, private sale value, instant cash offer, and car deal marketplace Instant Market Value (IMV)?",
    answer:
      "Trade-in values are usually lower, private-sale values trend higher, instant cash offers prioritize speed, and IMV reflects a fair market benchmark based on current data.",
  },
  {
    question: "What determines my value?",
    answer:
      "Mileage, condition, maintenance history, options, location, seasonality, vehicle history, and local demand all affect your vehicle's final value.",
  },
  {
    question: "Can I trade in my car if it's not paid off?",
    answer:
      "Yes. The remaining loan balance is typically paid from the trade-in amount first, and any difference is either returned to you or rolled into your next loan.",
  },
];

const VISIBLE_COUNT = 6;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
        open ? "rotate-180" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="#2C2C30"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FAQs() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [showAll, setShowAll] = useState(false);

  const visibleFaqs = showAll ? faqs : faqs.slice(0, VISIBLE_COUNT);

  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-[34px] font-semibold leading-none tracking-[-0.04em] text-[#2C2C30] sm:text-[42px] lg:text-[52px]">
            About Our Car Value Tool
          </h2>
          <div className="mx-auto mt-4 h-[3px] w-[96px] rounded-full bg-[#8F1BCC] sm:w-[104px]" />
        </div>

        <div className="mt-8 space-y-3 lg:mt-10">
          {visibleFaqs.map((faq, index) => {
            const open = openIndex === index;

            return (
              <div
                key={faq.question}
                className="relative overflow-hidden rounded-[14px] border border-[#E5E5E8] bg-[#F4F4F5] transition-colors duration-300"
              >
                {open ? (
                  <div className="absolute inset-y-0 left-0 w-[2px] bg-[#8F1BCC]" />
                ) : null}
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5 lg:px-[16px]"
                  aria-expanded={open}
                >
                  <span className="text-[16px] font-medium leading-[1.35] text-[#2D2D31] sm:text-[17px] lg:text-[16px]">
                    {faq.question}
                  </span>
                  <Chevron open={open} />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 text-[12px] leading-[1.5] text-[#77757C] sm:px-5 lg:px-[16px]">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {faqs.length > VISIBLE_COUNT && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex h-[38px] min-w-[136px] items-center justify-center rounded-full bg-[#7F0FBC] px-8 text-[16px] font-medium text-white transition hover:bg-[#6d0aa1]"
            >
              {showAll ? "Show Less" : "Load More"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
