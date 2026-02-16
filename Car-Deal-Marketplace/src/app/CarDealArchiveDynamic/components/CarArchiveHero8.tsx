"use client"
import React, { useState } from "react";
import { CarListing } from "@/app/Data/NewCarData"; // Adjust the path as necessary

interface CarTrimsProps {
  car: CarListing;
}

const CarTrims: React.FC<CarTrimsProps> = ({ car }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpansion = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index); // Toggle between expanded and collapsed
  };

  return (
    <div className="space-y-4 max-w-[1300px] mx-auto mb-10 md:mb-30">
      <h2 className="text-2xl font-semibold text-black max-md:p-5 md:py-10">Trims & Specs</h2>
      <div className="space-y-6 bg-[#EFE3F5] px-5 py-5 md:px-10 md:py-8 rounded-3xl">
        {car.trims.map((trim, index) => (
          <div key={index}>
            <div
              className={`flex flex-col p-2 bg-[#FCFCFC] cursor-pointer md:px-10 shadow-none justify-center ${
                expandedIndex === index ? "h-auto rounded-2xl" : "h-[60px] rounded-full"
              }`}
              onClick={() => toggleExpansion(index)}
            >
              {/* Tab Header */}
              <div className="flex justify-between items-center">
                <div className="text-xs md:text-base font-semibold text-[#7800B0]">{trim.name}</div>
                <div className="flex items-center md:gap-8">
                  <div className="text-xs md:text-base text-[#282828]">{`Original MSRP: ${trim.msrp}`}</div>
                  <div
                    className={`text-3xl text-[#282828] transform transition-transform duration-300 ${
                      expandedIndex === index ? "rotate-45" : "rotate-0"
                    }`}
                  >
                    +
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {expandedIndex === index && (
                <div className="mt-4 md:px-4 md:py-4">
                  {trim.details.map((detail, detailIndex) => (
                    <div key={detailIndex} className="flex mb-4 max-md:gap-7">
                      <div className="w-1/4 font-semibold text-xs md:text-base text-[#282828]">{detail.title}:</div>
                      <div className="w-3/4 text-xs md:text-base text-[#626262]">{detail.description}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CarTrims;
