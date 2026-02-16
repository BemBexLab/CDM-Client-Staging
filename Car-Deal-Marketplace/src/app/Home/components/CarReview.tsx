"use client";

import React, { useState, useEffect } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { IoStar } from "react-icons/io5";
import Button from "../../../components/Button";
import Image from 'next/image';

const CarReviewCard = ({
  imageUrl,
  rating,
  title,

}: {
  imageUrl: string;
  rating: string;
  title: string;

}) => {
  return (
    <div className="w-full max-w-lg rounded-2xl  bg-[#EFE3F5] flex-shrink-0 relative">
  <Image
  className="w-full h-80 object-cover rounded-2xl"
  src={imageUrl}
  alt={title}
  width={500} // Adjust width based on your design needs
  height={320} // Adjust height based on your design needs
/>
  
  {/* Overlapping section */}
  <div className="absolute top-65 left-0 right-0 px-6 py-4 bg-[#EFE3F5] rounded-2xl mx-4">
    <p className="text-[15px] font-medium text-[#626262] font-geist-mono flex items-center">
  Expert rating: {rating}/10
  {/* Display 5 stars */}
  {[...Array(5)].map((_, index) => (
    <IoStar key={index} className="ml-1 text-[20px] text-[#7800B0]" />
  ))}
</p>
    <p className="text-[17px] font-semibold text-black uppercase mb-1 font-geist-mono">{title}</p>
  </div>
</div>

  );
};

const CarReviewsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(3);

  const cards = [
    {
      imageUrl: "/Home/image (1).png",
      rating: "8.0",
      title: "2025 Nissan Armada Review",
    },
    {
      imageUrl: "/Home/image (2).png",
      rating: "8.0",
      title: "2025 Nissan Pathfinder Review",

    },
    {
      imageUrl: "/Home/image (3).png",
      rating: "8.0",
      title: "2025 Nissan Frontier Review",
    },
  ];

  useEffect(() => {
    const updateCardsPerView = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setCardsPerView(1); // small screens
      } else if (width < 1024) {
        setCardsPerView(2); // medium screens
      } else {
        setCardsPerView(3); // large screens
      }
    };

    updateCardsPerView();
    window.addEventListener("resize", updateCardsPerView);
    return () => window.removeEventListener("resize", updateCardsPerView);
  }, []);

  const visibleCards = cards.slice(currentIndex, currentIndex + cardsPerView);

  const handleNext = () => {
    if (currentIndex + cardsPerView < cards.length) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return (
    <div className="py-8 relative mt-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[25px] sm:text-[30px] md:text-[42px] font-bold text-gray-900">Car Reviews</h2>
          <Button className="bg-[#7800B0] hover:bg-white hover:text-[#7800B0] hover:border-[#7800B0] border-2 border-transparent text-white rounded-full font-bold px-5 py-2 md:px-16 transition-colors duration-300">
            View all
          </Button>
   
        </div>

        <div className="relative">
          <div className="flex justify-center">
            <div
              className={`grid gap-6 ${
                cardsPerView === 1
                  ? "grid-cols-1"
                  : cardsPerView === 2
                  ? "grid-cols-2"
                  : "grid-cols-3"
              }`}
            >
              {visibleCards.map((card, index) => (
                <CarReviewCard
                  key={index}
                  imageUrl={card.imageUrl}
                  title={card.title}
                  rating={card.rating}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`absolute left-2 top-1/2 -translate-y-1/2 bg-[#7800B0] rounded-full shadow-md p-2 z-10 transition-opacity text-white hover:bg-white hover:text-[#7800B0] ${
              currentIndex === 0
                ? "opacity-40 cursor-not-allowed"
                : "opacity-100"
            }`}
            aria-label="Scroll left"
          >
            <FaChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex + cardsPerView >= cards.length}
            className={`absolute right-2 top-1/2 -translate-y-1/2 bg-[#7800B0] rounded-full shadow-md p-2 z-10 transition-opacity text-white hover:bg-white hover:text-[#7800B0] ${
              currentIndex + cardsPerView >= cards.length
                ? "opacity-40 cursor-not-allowed"
                : "opacity-100"
            }`}
            aria-label="Scroll right"
          >
            <FaChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarReviewsSection;
