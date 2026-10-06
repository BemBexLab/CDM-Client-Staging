'use client';
import { useState } from "react";

export default function FAQ() {
    const faqs = [
        {
            question: "Who are we and what do we do?",
            answer:
                "We are an online marketplace that connects buyers and sellers with trusted dealers and verified listings. We make vehicle shopping simple, transparent and secure by providing detailed information, inspection data and helpful tools.",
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

    const [openIndex, setOpenIndex] = useState<number | null>(0);
    const [showAll, setShowAll] = useState<boolean>(false);
    const VISIBLE_COUNT = 4;

    const visibleFaqs = showAll ? faqs : faqs.slice(0, VISIBLE_COUNT);

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="py-16 px-4 md:px-8 bg-white">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <span className="text-[#7800B0] text-sm font-semibold uppercase tracking-wide">
                            FREQUENTLY ASKED QUESTIONS
                        </span>
                        <div className="w-12 h-0.5 bg-[#7800B0]"></div>
                    </div>
                    <h2 className="text-3xl md:text-3xl lg:text-4xl font-bold text-[#1A1A1A]">
                        Frequently Asked <span className="text-[#7800B0]">Questions</span>
                    </h2>
                </div>

                {/* FAQ Items */}
                <div className="space-y-3 mb-10">
                    {visibleFaqs.map((faq, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div
                                key={index}
                                className={`rounded-2xl border border-[#7800B0] overflow-hidden transition-all duration-300 ${
                                    isOpen ? "bg-[#F5F0FF]" : "bg-white"
                                }`}
                            >
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full flex justify-between items-center px-4 sm:px-6 py-2 sm:py-4 text-left"
                                    aria-expanded={isOpen}
                                >
                                    <span className={`font-medium text-base md:text-lg ${isOpen ? "text-[#1A1A1A]" : "text-[#1A1A1A]"}`}>
                                        {faq.question}
                                    </span>
                                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors duration-300 ${
                                        isOpen ? "bg-[#7800B0]" : "bg-[#F3E8FF]"
                                    }`}>
                                        {isOpen ? (
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                            </svg>
                                        ) : (
                                            <svg className="w-3 h-3 text-[#7800B0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                            </svg>
                                        )}
                                    </div>
                                </button>
                                
                                <div
                                    className={`overflow-hidden transition-all duration-300 ${
                                        isOpen ? "max-h-96" : "max-h-0"
                                    }`}
                                >
                                    <div className="px-6 pb-4 text-gray-600 text-sm md:text-base leading-relaxed">
                                        {faq.answer}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Show More Button */}
                {faqs.length > VISIBLE_COUNT && (
                    <div className="text-center">
                        <button
                            onClick={() => setShowAll(!showAll)}
                            className="inline-flex items-center gap-2 bg-[#7800B0] text-white px-8 py-3 rounded-full font-medium hover:bg-[#6a009c] transition-colors duration-300"
                        >
                            {showAll ? "Show Less" : "Show More"}
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}