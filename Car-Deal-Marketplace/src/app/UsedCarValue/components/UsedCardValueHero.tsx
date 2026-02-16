"use client";

import Image from "next/image";
import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import Button from "../../../components/Button";

const UsedCarValueHero = () => {
  const [searchMode, setSearchMode] = useState<"license" | "makeModel">("license");

  return (
    <div className="relative w-full bg-[#EFE3F5] pt-16">
      {/* Heading Section */}
      <div className="text-center px-4">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Get Instant Offer
        </h2>
        <p className="text-[#626262] text-base sm:text-lg md:text-xl">
          Our car valuation tool is powered by data from over 4 million listings, helping you find the best price when selling, trading or buying a car.
        </p>
      </div>

      {/* Toggle Buttons */}
      <div className="relative z-30 mt-10 bg-white max-w-[320px] mx-auto flex justify-center gap-4 px-4 pt-3 rounded-t-4xl">
        <button
          onClick={() => setSearchMode("license")}
          className={`px-4 py-1 rounded-full transition ${
            searchMode === "license"
              ? "bg-[#7800B0] text-white "
              : "bg-white text-gray-700 border border-gray-300"
          }`}
        >
          License Plate
        </button>
        <button
          onClick={() => setSearchMode("makeModel")}
          className={`px-4 py-1 rounded-full transition ${
            searchMode === "makeModel"
              ? "bg-[#7800B0] text-white "
              : "bg-white text-gray-700 border border-gray-300"
          }`}
        >
          Make & Model
        </button>
      </div>

      {/* Search Form Section */}
      <div className="relative z-10 max-w-4xl mx-auto w-full px-4 lg:bottom-4">
        <div className="flex flex-col lg:flex-row items-center justify-center bg-white overflow-hidden gap-4 p-4 sm:p-2 text-black lg:h-[100px] rounded-t-2xl">
          {searchMode === "license" ? (
            <>
              {/* INPUT needs w-full */}
              <input
                type="text"
                placeholder="Enter license plate or VIN"
                className="flex-1 w-full px-4 py-3 rounded-full bg-[#F1F1F1] text-sm sm:text-base outline-none"
              />
              {/* SELECT wrapper needs w-full */}
              <div className="relative flex-1 w-full">
                <select className="w-full px-4 py-3 rounded-full bg-[#F1F1F1] text-sm sm:text-base outline-none appearance-none pr-10">
                  <option>State</option>
                  <option>CA</option>
                  <option>NY</option>
                  <option>TX</option>
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-700 text-xl">
                  <FiChevronDown />
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="relative flex-1 w-full">
                <select className="w-full px-4 py-3 rounded-full bg-[#F1F1F1] text-sm sm:text-base outline-none appearance-none pr-10">
                  <option>Make</option>
                  <option>Toyota</option>
                  <option>Honda</option>
                  <option>Ford</option>
                  {/* Add more makes here */}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-700 text-xl">
                  <FiChevronDown />
                </span>
              </div>
              <div className="relative flex-1 w-full">
                <select className="w-full px-4 py-3 rounded-full bg-[#F1F1F1] text-sm sm:text-base outline-none appearance-none pr-10">
                  <option>Model</option>
                  <option>Camry</option>
                  <option>Civic</option>
                  <option>F-150</option>
                  {/* Add more models here */}
                </select>
                <span className="pointer-events-none absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-700 text-xl">
                  <FiChevronDown />
                </span>
              </div>
            </>
          )}

          <Button className="bg-[#7800B0] text-white px-6 py-3 rounded-full text-sm sm:text-base whitespace-nowrap">
            Find Car Values
          </Button>
        </div>
      </div>

      {/* Cars and Purple Bar */}
      <div className="relative h-[200px] sm:h-[250px] md:h[200px] lg:h-[150px] 2xl:h-[105px]">
        {/* Purple Background Bar */}
        <div className="absolute inset-x-0 bottom-0 h-[80px] sm:h-[100px] md:h-[120px] bg-[#7800B0] z-0" />

        {/* Car Images */}
        <div className="absolute bottom-0 left-0 w-1/2 max-w-[300px] z-10">
          <Image
            src="/UsedCarsValue/Rectangle 17 (1).png"
            alt="Green Truck"
            width={500}
            height={300}
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="absolute bottom-0 right-0 w-1/2 max-w-[300px] z-10">
          <Image
            src="/UsedCarsValue/Rectangle 18 (1).png"
            alt="Orange Truck"
            width={500}
            height={300}
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default UsedCarValueHero;
