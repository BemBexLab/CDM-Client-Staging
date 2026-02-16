"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";


import LocationAndDelivery from "../../../AllCars/components/ExtendableSideBar/LocationAndDelivery";
import PriceAndPayment from "../../../AllCars/components/ExtendableSideBar/PriceAndPayment";
import Mileage from "../../../AllCars/components/ExtendableSideBar/Mileage";
import Years from "../../../AllCars/components/ExtendableSideBar/Years";
import OnlineShoppingOptions from "../../../AllCars/components/ExtendableSideBar/OnlineShoppingOptions";
import ExteriorColorFilter from "../../../AllCars/components/ExtendableSideBar/ExteriorColorFilter";
import InteriorColorFilter from "../../../AllCars/components/ExtendableSideBar/InteriorColorFilter";
import Transmission from "../../../AllCars/components/ExtendableSideBar/Transmission";
import Make from "../../../AllCars/components/ExtendableSideBar/Make";
import FuelType from "../../../AllCars/components/ExtendableSideBar/FuelType";
import Engine from "../../../AllCars/components/ExtendableSideBar/Engine";
import HybridAndElectric from "../../../AllCars/components/ExtendableSideBar/HybridAndElectric";
import NewUsedCpo from "../../../AllCars/components/ExtendableSideBar/NewUsedCpo";
import Features from "../../../AllCars/components/ExtendableSideBar/Features";
import NumberOfSeatsOption from "../../../AllCars/components/ExtendableSideBar/NumberOfSeats";
import NumberOfDoorOption from "../../../AllCars/components/ExtendableSideBar/NumberOfDoors";
import DealRatings from "../../../AllCars/components/ExtendableSideBar/DealRating";
import PhotosOption from "../../../AllCars/components/ExtendableSideBar/Photos";
import VehicleHistoryOption from "../../../AllCars/components/ExtendableSideBar/VehicleHistory";
import VehiclesHistory2 from "../../../AllCars/components/ExtendableSideBar/VehicleHistory2";
import DaysOnMarket from "../../../AllCars/components/ExtendableSideBar/DaysOnMarket";
import GasMileage from "../../../AllCars/components/ExtendableSideBar/GasMileage";
import NHTSAOverallSafetyRating from "../../../AllCars/components/ExtendableSideBar/NHTSAOverallSafetyRating";
import PriceDropsption from "../../../AllCars/components/ExtendableSideBar/PriceDrops";
import DealerRating from "../../../AllCars/components/ExtendableSideBar/Dealerrating";
import SellerTypeOption from "../../../AllCars/components/ExtendableSideBar/SellerType";
import NewCarCard from "../CarCard/NewCarCards";

export default function CarDetailArchive() {
  const [activeTab, setActiveTab] = useState<"license" | "make">("license");
  const [selectedMake, setSelectedMake] = useState<string>("All Makes");
  const [selectedModel, setSelectedModel] = useState<string>("All Models");
  const [selectedZipCode, setSelectedZipCode] = useState<string>("Zip Code");
  const [active, setActive] = useState<"car" | "body" | "price">("car");

  return (
    <div className="flex flex-col md:flex-row min-h-screen px-6 md:px-20 lg:px-14 xl:px-10 2xl:px-28 bg-gray-50 mt-6 lg:mt-14">
      {/* Sidebar */}
      <div className="w-full md:w-80 bg-white p-3 md:p-6 shadow-sm md:rounded-xl mb-4 md:mb-0 border-b md:border-none">
        {/* Tab Navigation */}
        <div className="flex mb-6 bg-[#FCFCFC]">
          <button
            onClick={() => setActiveTab("license")}
            className={`px-4 py-2 rounded-3xl text-sm font-medium ${
              activeTab === "license"
                ? "bg-gray-800 text-white"
                : "bg-[#F8F8F8] text-gray-700"
            }`}
          >
            License plate/VIN
          </button>
          <button
            onClick={() => setActiveTab("make")}
            className={`px-4 py-2 rounded-3xl text-sm font-medium ${
              activeTab === "make"
                ? "bg-gray-800 text-white"
                : "bg-[#F8F8F8] text-gray-700"
            }`}
          >
            Make/Model
          </button>
        </div>
        {/* Filter Buttons */}
        <div className="flex mb-6 rounded-lg">
          <button
            className={`px-4 py-2 text-sm font-medium border-r-[1px] border-[#626262] rounded-l-lg
            ${
              active === "car"
                ? "bg-[#7800B0] text-white"
                : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setActive("car")}
          >
            Car
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium
            ${
              active === "body"
                ? "bg-[#7800B0] text-white"
                : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setActive("body")}
          >
            Body style
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-l-[1px] border-[#626262] rounded-r-lg
            ${
              active === "price"
                ? "bg-[#7800B0] text-white"
                : "bg-gray-200 text-gray-700"
            }`}
            onClick={() => setActive("price")}
          >
            Price
          </button>
        </div>
        {/* Make Dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-black mb-2">
            Make
          </label>
          <div className="relative">
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>All Makes</option>
              <option>Mazda</option>
              <option>Nissan</option>
              <option>Toyota</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
        {/* Model Dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-black mb-2">
            Model
          </label>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>All Models</option>
              <option>CX-5</option>
              <option>Pathfinder</option>
              <option>Rogue</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
        {/* Zip Code Dropdown */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-black mb-2">
            Zip Code
          </label>
          <div className="relative">
            <select
              value={selectedZipCode}
              onChange={(e) => setSelectedZipCode(e.target.value)}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>Zip Code</option>
              <option>07094</option>
              <option>07030</option>
              <option>07302</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
        {/* Search Button */}
        <button className="w-full bg-[#7800B0] text-white py-3 rounded-3xl font-medium hover:bg-white hover:text-[#7800B0] border-[2px] border-[#7800B0] transition-colors mb-6">
          Search
        </button>
        {/* Expandable Sections */}
        <div className="space-y-4">
          <LocationAndDelivery />
          <PriceAndPayment />
          <Mileage />
          <Years />
          <OnlineShoppingOptions />
          <ExteriorColorFilter />
          <InteriorColorFilter />
          <Transmission />
          <Make />
          <FuelType />
          <Engine />
          <HybridAndElectric />
          <NewUsedCpo />
          <Features />
          <NumberOfSeatsOption />
          <NumberOfDoorOption />
          <DealRatings />
          <PhotosOption />
          <VehicleHistoryOption />
          <VehiclesHistory2 />
          <DaysOnMarket />
          <GasMileage />
          <NHTSAOverallSafetyRating />
          <PriceDropsption />
          <DealerRating />
          <SellerTypeOption />
        </div>
      </div>
      {/* Main Content */}
      <div className="flex-1 p-2 md:p-6 w-full">
        {/* Header */}
        

        {/* Car Listings Grid */}
        <NewCarCard />

      </div>
    </div>
  );
}
