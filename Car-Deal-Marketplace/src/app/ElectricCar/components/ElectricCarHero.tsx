"use client";

import Image from "next/image";
import Button from "../../../components/Button";
import { ChevronDown } from "lucide-react";
// import { useState } from "react";

export default function ElectricCar() {
  // const [activeTab, setActiveTab] = useState<"Buy" | "Sell/Trades">("Buy");

  // const handleTabClick = (tab: "Buy" | "Sell/Trades") => {
  //   setActiveTab(tab);
  // };

  return (
    <section className="relative w-full lg:h-[460px] bg-[#EFE3F5] lg:bg-transparent">
      {/* Background split (only for large screens) */}
      <div className="hidden lg:flex absolute top-0 left-0 w-full h-full z-0">
        <div className="w-3/4 bg-[#EFE3F5]" />
        <div className="w-1/4 bg-[#7800B0]" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row h-full px-6 md:px-16 lg:px-32 pt-10 lg:pt-20 gap-10 lg:gap-0">
        {/* Left content */}
        <div className="flex flex-col items-start gap-5 max-w-[700px]  md:pl-6">
          <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900  font-geist-mono lg:text-nowrap">
            Find your electric car today
          </h1>

          <p className="text-[#626262] text-base sm:text-lg lg:text-[20px] font-normal leading-tight font-geist-mono">
            Explore the latest EVs for sale, expert reviews and guides
          </p>
        </div>

        {/* Car image */}
        <div className="absolute top-[180px] sm:top-[200px] md:top-32 lg:top-1 right-0 w-full sm:w-[600px] md:w-[800px] lg:w-[1000px] h-[300px] lg:h-[700px] pointer-events-none">
          <div className="relative w-full h-full">
            <Image
              src="/ElectricCar/ElectricCarMain.png"
              alt="Car Image"
              fill
              className="object-contain object-right"
              priority
            />
          </div>
        </div>

        {/* Form */}
        <div className="relative lg:absolute bottom-[-40px] z-20 w-full sm:w-[400px] mt-[200px] sm:mt-[140px] md:mt-[180px] lg:mt-0">
          <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
            {/* Dropdown 1 */}
            <div className="space-y-4">
      {/* Dropdown 1 */}
      <div className="relative">
        <select className="bg-[#EBEBEB] text-black py-3 px-4 rounded-full w-full focus:outline-none appearance-none">
          <option>Choose a make</option>
          <option>New</option>
          <option>Used</option>
          <option>Certified</option>
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
      </div>

      {/* Dropdown 2 */}
      <div className="relative">
        <select className="bg-[#EBEBEB] text-[#626262] py-3 px-4 rounded-full w-full focus:outline-none appearance-none">
          <option>Choose a modal</option>
          <option>Honda</option>
          <option>Toyota</option>
          <option>Ford</option>
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
      </div>

      {/* Dropdown 3 */}
      <div className="relative">
        <select className="bg-[#EBEBEB] text-[#626262] py-3 px-4 rounded-full w-full focus:outline-none appearance-none">
          <option>Choose a year</option>
          <option>2025</option>
          <option>2020</option>
          <option>2015</option>
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
      </div>
    </div>

            {/* Submit Button */}
            <Button className="bg-[#7800B0] text-white py-3 px-4 rounded-3xl w-full font-semibold">
              Get Your Offers
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
