"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";

const cardWidth = 280; // fixed width of each card
const gap = 24;

const CarReviewCard = ({
  imageUrl,
  reviewText,
}: {
  imageUrl: string;
  reviewText: string;
}) => {
  return (
    <div className="w-[280px] flex-shrink-0 rounded-lg shadow-md overflow-hidden bg-white">
      <Image
        className="w-full h-60 object-cover"
        src={imageUrl}
        alt={reviewText}
        width={800} // Set the desired width (in px)
        height={240} // Set the desired height (in px)
        style={{ width: "100%", height: "240px", objectFit: "cover" }} // To ensure the Tailwind classes work as expected
      />
      <div className="px-4 py-3 bg-[#EFE3F5] rounded-b-lg">
        <p className="text-sm font-semibold text-gray-900">{reviewText}</p>
      </div>
    </div>
  );
};

const SellersResources = () => {
  const [index, setIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(4);

  const cardData = [
    {
      reviewText: "Selling a Leased Car: Dealership vs Private vs Online",
      imageUrl: "/UsedCarsValue/Rectangle 15 (5).png",
    },
    {
      reviewText: "Understanding Taxes When Buying and Selling a Car",
      imageUrl: "/UsedCarsValue/Rectangle 15 (6).png",
    },
    {
      reviewText: "Car Title Signed But Never Transferred: Heres What to Do",
      imageUrl: "/UsedCarsValue/Rectangle 15 (7).png",
    },
    {
      reviewText: "Car Title Signed But Never Transferred: Heres What to Do",
      imageUrl: "/UsedCarsValue/Rectangle 15 (5).png",
    },
    {
      reviewText: "Car Title Signed But Never Transferred: Heres What to Do",
      imageUrl: "/UsedCarsValue/Rectangle 15 (6).png",
    },
    {
      reviewText: "Car Title Signed But Never Transferred: Heres What to Do",
      imageUrl: "/UsedCarsValue/Rectangle 15 (7).png",
    },
  ];

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Dynamically set cards per view based on window size
  useEffect(() => {
    const updateCardsPerView = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setCardsPerView(4); // lg screens
      } else if (width >= 768) {
        setCardsPerView(3); // md screens
      } else {
        setCardsPerView(1); // sm screens
      }
      setIndex(0); // Reset index on resize to avoid overflow issues
      if (scrollContainerRef.current) {
        scrollContainerRef.current.style.transform = `translateX(0)`;
      }
    };

    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const maxIndex = Math.max(0, cardData.length - cardsPerView);

  const handleScroll = (direction: "left" | "right") => {
    const newIndex =
      direction === "left"
        ? Math.max(index - 1, 0)
        : Math.min(index + 1, maxIndex);
    setIndex(newIndex);
    const offset = newIndex * (cardWidth + gap);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.transform = `translateX(-${offset}px)`;
    }
  };

  return (
    <div className="py-8 relative overflow-hidden mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Buyer Resources
            <div className="w-24 h-1 bg-[#7800B0] mt-2 rounded-full" />
          </h2>
          <button className="bg-[#7800B0] hover:bg-white hover:text-[#7800B0] hover:border-[#7800B0] border-2 border-transparent text-white rounded-full font-bold py-2 px-4 transition-colors duration-300">
            View all
          </button>
        </div>

        {/* Cards container */}
        <div className="relative">
          {/* Scroll buttons */}
          <button
            onClick={() => handleScroll("left")}
            disabled={index === 0}
            className="absolute -left-6 top-1/2 -translate-y-1/2 z-20 bg-[#7800B0] rounded-full shadow-md p-2 text-white hover:bg-white hover:text-[#7800B0] disabled:opacity-30"
            aria-label="Scroll left"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={() => handleScroll("right")}
            disabled={index >= maxIndex}
            className="absolute -right-6 top-1/2 -translate-y-1/2 z-20 bg-[#7800B0] rounded-full shadow-md p-2 text-white hover:bg-white hover:text-[#7800B0] disabled:opacity-30"
            aria-label="Scroll right"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Card wrapper */}
          <div
            className="overflow-hidden mx-auto"
            style={{
              width: `${cardsPerView * cardWidth + (cardsPerView - 1) * gap}px`,
            }}
          >
            <div
              ref={scrollContainerRef}
              className="flex transition-transform duration-500 ease-in-out gap-6"
            >
              {cardData.map(({ imageUrl, reviewText }, i) => (
                <CarReviewCard
                  key={i}
                  imageUrl={imageUrl}
                  reviewText={reviewText}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellersResources;
