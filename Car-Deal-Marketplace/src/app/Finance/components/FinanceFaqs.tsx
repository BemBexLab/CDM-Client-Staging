'use client';
import { useState } from "react";

export default function FinanceFAQs() {
  const categories = [
    "Getting pre-qualified",
    "Our participating lenders & rates",
    "Using pre-qualification offers"
  ];

  const faqs = [
    {
      category: "Getting pre-qualified",
      question: "How do I know if I am getting a good deal?",
      answer:
        "Car Deal Marketplace uses market data, historical trends, and vehicle condition to determine valuations.",
    },
    {
      category: "Getting pre-qualified",
      question: "How do I know if I am getting a good deal?",
      answer:
        "Car Deal Marketplace uses market data, historical trends, and vehicle condition to determine valuations.",
    },
    {
      category: "Getting pre-qualified",
      question: "How do I know if I am getting a good deal?",
      answer:
        "Car Deal Marketplace uses market data, historical trends, and vehicle condition to determine valuations.",
    },
    {
      category: "Getting pre-qualified",
      question: "How do I finance a used car?",
      answer:
        "Our values are updated frequently using real-world data to ensure accuracy for trade-ins and private sales.",
    },
    {
      category: "Our participating lenders & rates",
      question: "Can I lease a used car?",
      answer:
        "You can compare listings against our values to ensure you're getting a fair deal before making a purchase.",
    },
    {
      category: "Our participating lenders & rates",
      question: "Are loan rates higher for used cars? Why?",
      answer:
        "Use our pricing to list your car competitively and attract more buyers while knowing your car's worth.",
    },
    {
      category: "Using pre-qualification offers",
      question: "How much mileage is too much?",
      answer:
        "Trade-in is typically lower, private sale is higher. IMV is the average fair price. Instant cash offers are immediate buyout options.",
    },
    {
      category: "Using pre-qualification offers",
      question: "What’s an extended warranty? Is it worth it?",
      answer:
        "Condition, mileage, location, seasonality, and demand are major factors in calculating your car's value.",
    },
    {
      category: "Using pre-qualification offers",
      question: "Is it better to buy privately or through a dealer?",
      answer:
        "Yes, but the remaining loan balance will be subtracted from your trade-in value or rolled into a new loan.",
    },
  ];

  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const filteredFaqs = faqs.filter((faq) => faq.category === selectedCategory);

  return (
    <section className="max-w-full md:max-w-[1612px] mx-auto items-center gap-12 px-4 md:px-0 mt-20">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2">
        <div className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize">
          Frequently Asked Questions
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center items-center gap-3 text-[#282828] text-center font-geistmono text-sm sm:text-base">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setOpenIndex(null);
              }}
              className={`px-4 py-2 rounded-full transition-colors duration-200 ${
                selectedCategory === category
                  ? "bg-[#7800B0] text-white"
                  : "bg-[#EFE3F5] hover:border-1px hover:border-[#7800B0] text-black"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Filtered FAQs */}
        <div className="w-full max-w-[1300px] mx-auto">
          {filteredFaqs.map((faq, index) => (
            <div key={index} className="mb-4">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center text-left px-4 sm:px-5 py-3 border border-[#7800B0] rounded-full cursor-pointer hover:bg-[#7800B0] hover:text-white text-[#282828] transition-colors"
              >
                <span className="font-geistmono text-sm sm:text-base lg:text-[18px] font-normal leading-snug">
                  {faq.question}
                </span>
                <svg
                  className={`!w-5 !h-5 flex-shrink-0 transform transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openIndex === index && (
                <div className="mt-2 px-5 text-[#555] text-sm sm:text-base leading-relaxed font-geistmono">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
