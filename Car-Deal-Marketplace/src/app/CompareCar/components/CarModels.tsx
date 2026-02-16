'use client'

import React, { useState } from "react";
import { FiChevronUp } from "react-icons/fi";

type ShopEVsByMakeProps = {
  title2?: string;
  title3?: string;
  carMakes: string[][];
};

export default function CarModels({ title2, title3, carMakes }: ShopEVsByMakeProps) {
  const [isOpen, setIsOpen] = useState(true); // open by default

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="w-full max-w-[1611px] mx-auto px-4 sm:px-6 lg:px-40 pt-6 md:pt-10 lg:pt-16 overflow-x-hidden">
      {/* Header with title2 on left and up arrow on right */}
      <div className="flex items-center justify-between mb-4 cursor-pointer select-none" onClick={toggleOpen}>
        <h1 className="text-2xl font-bold text-gray-800">{title2}</h1>
        <FiChevronUp
          className={`w-6 h-6 bg-[#7800B0] rounded-full  text-white transition-transform duration-300 ${isOpen ? "" : "rotate-180"}`}
        />
      </div>

      <div className="mb-8">
        <h1 className="text-xl font-bold text-gray-800 mb-2">{title3}</h1>
      </div>

      {/* Responsive Grid */}
      {isOpen && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {carMakes.flat().map((make, index) => (
            <div
              key={index}
              className="w-full text-left py-3 px-4 cursor-pointer hover:bg-gray-50 rounded-full transition-colors border border-gray-100"
            >
              <span className="text-[#7800B0] font-semibold text-sm sm:text-base">{make}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
