'use client';
import { useState } from "react";
import Button from "../../../components/Button";

export default function AboutOurCar() {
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
      question:
        "How to use car deal marketplace vehicle values when buying a car?",
      answer:
        "You can compare listings against our values to ensure you're getting a fair deal before making a purchase.",
    },
    {
      question:
        "How to use car deal marketplace vehicle values when selling your car?",
      answer:
        "Use our pricing to list your car competitively and attract more buyers while knowing your car's worth.",
    },
    {
      question:
        "What's the difference between trade-in, private sale value, instant cash offer, and car deal marketplace Instant Market Value (IMV)?",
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

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState<boolean>(false);
  const VISIBLE_COUNT = 4;

  const visibleFaqs = showAll ? faqs : faqs.slice(0, VISIBLE_COUNT);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="max-w-full md:max-w-[1612px] mx-auto items-center gap-12 px-4 pb-10 md:px-0 mt-20">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-5 px-2">
        <div className="self-stretch text-[#282828] text-center font-geist-mono text-xl text-[36px] md:text-[42px] font-bold capitalize">
          About our car value tool
        </div>
        <div className="w-[240px] border-t-4 border-[#7800B0] mx-auto mb-7" />

        <div className="w-full sm:w-11/12 md:w-4/5 lg:w-6/7 mx-auto">
          {visibleFaqs.map((faq, index) => {
            const isNewlyShown = showAll && index >= VISIBLE_COUNT;
            return (
              <div key={index} className="mb-4" style={isNewlyShown ? {
                animation: `fadeSlideUp 500ms ease-out ${(index - VISIBLE_COUNT) * 100}ms both`
              } : {}}>
                <button
                  onClick={() => toggleFAQ(index)}
                  className={`w-full flex justify-between items-center gap-3 text-left px-4 sm:px-5 border border-[#7800B0] rounded-full cursor-pointer text-[#282828] transition-all duration-300 min-h-[64px] sm:min-h-[72px] ${openIndex === index
                    ? "bg-[#7800B0] text-white shadow-lg"
                    : "bg-white hover:bg-[#7800B0] hover:text-white"
                    }`}
                  aria-expanded={openIndex === index}
                >
                  <span className="font-geist-mono text-sm sm:text-base text-[12px] lg:text-[15px] 2xl:text-[18px] font-normal leading-snug faq-question-clamp break-words">
                    {faq.question}
                  </span>
                  <svg
                    className={`w-5 h-5 transform transition-transform duration-500 ${openIndex === index ? "rotate-180" : ""
                      }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-500 ease-in-out ${openIndex === index ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
                    }`}
                >
                  <div className={`mt-2 px-5 text-[#555] text-[12px] 2xl:text-base leading-relaxed font-geist-mono transform transition-all duration-500 ${openIndex === index ? "translate-y-0" : "-translate-y-4"
                    }`}>
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {faqs.length > VISIBLE_COUNT && (
          <button
            onClick={() => {
              setShowAll((prev) => {
                const toggled = !prev;
                if (!toggled) setOpenIndex(null);
                return toggled;
              });
            }}
            className={`rounded-full w-[200px] h-[50px] transition-all duration-500 ease-out transform font-geist-mono font-medium ${showAll
              ? "bg-[#7800B0] text-white hover:bg-white hover:text-[#7800B0] hover:border-[#7800B0] border-2 border-transparent scale-100"
              : "bg-[#7800B0] text-white hover:bg-white hover:text-[#7800B0] hover:border-[#7800B0] border-2 border-transparent scale-100"
              } hover:scale-105 active:scale-95`}
          >
            {showAll ? "Show Less" : "Load More"}
          </button>
        )}

      </div>
    </section>
  );
}

const styles = `
  .faq-question-clamp{
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  @keyframes fadeSlideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

// Add styles to document
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);
}
