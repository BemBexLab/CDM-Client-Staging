'use client'

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface Car {
  id: number;
  title: string;
  price: string;
  mileage: string;
  dealType: string;
  location: string;
  image: string;
}

interface CompareCarCardsProps {
  mainTitle: string;
  carsData: Car[];
}

export default function CompareCarCards({ mainTitle, carsData }: CompareCarCardsProps) {
  const [visibleCount, setVisibleCount] = useState(3);
  const [startIndex, setStartIndex] = useState(0);

  // Update visibleCount based on window width
  useEffect(() => {
    function updateVisibleCount() {
      if (window.innerWidth >= 1024) setVisibleCount(3); // lg
      else if (window.innerWidth >= 768) setVisibleCount(2); // md
      else setVisibleCount(1); // sm
    }
    updateVisibleCount();
    window.addEventListener("resize", updateVisibleCount);
    return () => window.removeEventListener("resize", updateVisibleCount);
  }, []);

  const maxStartIndex = Math.max(0, carsData.length - visibleCount);

  // Handlers for arrows
  const handleLeftClick = () => {
    setStartIndex((prev) => Math.max(0, prev - 1));
  };

  const handleRightClick = () => {
    setStartIndex((prev) => Math.min(maxStartIndex, prev + 1));
  };

  const visibleCars = carsData.slice(startIndex, startIndex + visibleCount);

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 px-20">
    <h2 className="text-xl font-semibold text-gray-900">{mainTitle}</h2>
    <button className="bg-[#7800B0] text-white rounded-full px-5 py-2 text-sm hover:bg-purple-800 transition">
      Shop Now
    </button>
  </div>

      <div className="relative flex items-center gap-6">
        {/* Left arrow */}
        <button
          onClick={handleLeftClick}
          disabled={startIndex === 0}
          className={`absolute left-0 z-10 rounded-full w-10 h-10 flex items-center justify-center text-white transition ${
            startIndex === 0
              ? "bg-purple-300 cursor-not-allowed"
              : "bg-purple-700 hover:bg-purple-800"
          }`}
        >
          <FiChevronLeft className="w-6 h-6" />
        </button>

        {/* Car cards */}
        <div className="flex flex-1 gap-4 overflow-hidden px-12 justify-center ">
          {visibleCars.map((car) => (
            <div
              key={car.id}
              className="bg-[#EFE3F5] rounded-xl shadow-md md:min-w-[380px] flex-shrink-0"
            >
              <img
                src={car.image}
                alt={car.title}
                className="rounded-t-xl object-cover w-full h-48"
                loading="lazy"
              />
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{car.title}</h3>
                <p className="text-gray-700 mb-2">
                  {car.price} | {car.mileage}
                </p>
                <div className="flex items-center gap-1 mb-2 text-[#7800B0] font-semibold text-sm">
                  <Image
                    src="/ComapreCar/emojione-monotone_up-arrow.svg"
                    alt="Deal Icon"
                    width={20}
                    height={20}
                  />
                  {car.dealType}
                </div>
                <p className="text-gray-600 text-xs">{car.location}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={handleRightClick}
          disabled={startIndex === maxStartIndex}
          className={`absolute right-0 z-10 rounded-full w-10 h-10 flex items-center justify-center text-white transition ${
            startIndex === maxStartIndex
              ? "bg-purple-300 cursor-not-allowed"
              : "bg-purple-700 hover:bg-purple-800"
          }`}
        >
          <FiChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
