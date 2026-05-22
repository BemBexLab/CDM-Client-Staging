"use client";

import { useState } from "react";

const faqs = [
  {
    question: "How does car deal marketplace come up with its car valuations?",
    answer:
      "Car Deal Marketplace uses market data, historical trends, and vehicle condition to determine valuations.",
  },
  {
    question: "How accurate are car deal marketplace values?",
    answer:
      "Our values are updated frequently using real-world data to ensure accuracy for trade-ins and private sales.",
  },
  {
    question: "How to use car deal marketplace vehicle values when buying a car?",
    answer:
      "You can compare listings against our values to ensure you're getting a fair deal before making a purchase.",
  },
  {
    question: "How to use car deal marketplace vehicle values when selling your car?",
    answer:
      "Use our pricing to list your car competitively and attract more buyers while knowing your car's worth.",
  },
  {
    question:
      "What's the difference between trade-in, private sale, instant cash offer, and IMV?",
    answer:
      "Trade-in is typically lower, private sale is higher. IMV is the average fair price. Instant cash offers are immediate buyout options.",
  },
  {
    question: "What determines my value?",
    answer:
      "Condition, mileage, location, seasonality, and demand are major factors in calculating your car's value.",
  },
  {
    question: "Can I trade in my car if it's not paid off?",
    answer:
      "Yes, but the remaining loan balance will be subtracted from your trade-in value or rolled into a new loan.",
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
      <div className="mx-auto max-w-[1680px] px-4 sm:px-5 lg:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-semibold leading-none tracking-[-0.04em] text-[#2C2C30] sm:text-4xl md:text-5xl lg:text-6xl">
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
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 text-left sm:px-4 lg:px-5"
                  aria-expanded={open}
                >
                  <span className="text-lg font-medium leading-[1.35] text-[#2D2D31] sm:text-xl md:text-2xl lg:text-xl">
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
                    <div className="px-4 pb-4 text-sm leading-[1.6] text-[#77757C] sm:px-4 sm:text-base md:text-md lg:px-5">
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
              className="inline-flex h-[38px] min-w-[136px] items-center justify-center rounded-full bg-[#7F0FBC] px-8 text-base font-medium text-white transition hover:bg-[#6d0aa1] sm:text-lg"
            >
              {showAll ? "Show Less" : "Load More"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
