'use client';
import { useState } from "react";

export default function FAQ() {
    const faqs = [
        {
            question: "Who are we and what do we do?",
            answer:
                "We are a car marketplace built to make buying and selling vehicles simple, transparent and trustworthy. We combine verified listings, dealer partnerships and helpful tools like inspection notes and finance estimates so buyers can make confident decisions.",
        },
        {
            question: "How do you verify vehicle listings?",
            answer:
                "Listings are verified through dealer-provided information, photo review, and where available, inspection reports and vehicle history providers. We surface inspection details and clear photos so you can assess condition before you visit.",
        },
        {
            question: "Do you offer certified pre-owned or warranties?",
            answer:
                "Some dealers list Certified Pre-Owned (CPO) vehicles with manufacturer-backed warranties — those listings will be clearly labeled and list the warranty terms. We also show optional extended-warranty offers when available.",
        },
        {
            question: "How do you determine pricing and values?",
            answer:
                "Our pricing uses market data, historical sale prices, vehicle condition, mileage and regional demand. This helps produce realistic valuations and fair listings for buyers and sellers.",
        },
        {
            question: "What happens if there's a problem after purchase?",
            answer:
                "Post-sale support depends on the seller's policy. For dealer sales, we help facilitate contact and dispute resolution. We recommend reviewing the seller's return and warranty terms before completing a purchase.",
        },
        {
            question: "How can dealers partner with you?",
            answer:
                "Dealers can apply to list on our platform; we onboard partners, verify dealership information and provide tools to manage inventory, pricing and leads. Visit our dealer portal or contact sales to get started.",
        },
        {
            question: "How can I contact customer support?",
            answer:
                "You can reach our support team via the Contact page, email, or in-app chat. We respond to inquiries about listings, payments and post-sale questions and work to resolve issues quickly.",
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
        <section className="max-w-full md:max-w-[1612px] mx-auto items-center gap-12 px-4 md:px-0 mt-10 md:mt-20 mb-20">
            <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2">
                <div className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-3xl md:text-4xl capitalize">
                    Frequently Asked Questions
                    <div className="w-[120px] border-t-4 border-[#7800B0] mx-auto mt-[2px]" />
                </div>


                <div className="w-full sm:w-11/12 md:w-4/5 lg:w-3/4 mx-auto">
                    {visibleFaqs.map((faq, index) => {
                        const isNewlyShown = showAll && index >= VISIBLE_COUNT;
                        return (
                            <div key={index} className={`mb-4 transition-all duration-500 ease-out ${isNewlyShown
                                ? "opacity-100 translate-y-0"
                                : "opacity-100 translate-y-0"
                                }`} style={isNewlyShown ? {
                                    animation: `fadeSlideUp 500ms ease-out ${(index - VISIBLE_COUNT) * 100}ms both`
                                } : {}}>
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className={`w-full flex justify-between items-center text-left px-4 sm:px-5 py-3 gap-3 min-h-[60px] sm:min-h-[64px] border border-[#7800B0] rounded-full cursor-pointer text-[#282828] transition-all duration-300 ${openIndex === index
                                        ? "bg-[#7800B0] text-white shadow-lg"
                                        : "bg-white hover:bg-[#7800B0] hover:text-white"
                                        }`}
                                    aria-expanded={openIndex === index}
                                >
                                    <span className="font-geist-mono text-sm sm:text-base lg:text-[18px] font-normal leading-tight flex-1">
                                        {faq.question}
                                    </span>
                                    <svg
                                        className={`w-5 h-5 flex-shrink-0 transform transition-transform duration-500 ${openIndex === index ? "rotate-180" : ""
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
                        {showAll ? "Show Less" : "Show More"}
                    </button>
                )}

            </div>
        </section>
    );
}

const styles = `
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
