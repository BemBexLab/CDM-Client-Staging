"use client"; // Add this directive to mark the file as a Client Component

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { PNLcarListings } from "../../Data/PNLDealCarData";
import Image from "next/image";
import Button from "@/components/Button";

const CarDetailPage = () => {
const params = useParams<{ id?: string | string[] }>();
const id = Array.isArray(params?.id) ? params.id[0] : params?.id ?? "";

  const [isPopupOpen, setIsPopupOpen] = useState(false); // Manage popup state

  const car = PNLcarListings.find((car) => car.id.toString() === id);

  if (!car) {
    return <div>Car not found</div>;
  }

  // Toggle popup visibility
  const togglePopup = () => {
    setIsPopupOpen(!isPopupOpen);
  };

  return (
    <div>
      <div className="bg-[#EFE3F5] py-16 relative overflow-visible">
        <div className="text-center">
          <h2 className="text-[30px] sm:text-[40px] md:text-[50px] lg:text-[60px] font-bold text-gray-900 mb-5">
            {car.name}
          </h2>
          <h2 className="text-[10px] lg:text-[15px] font-normal text-[#626262]">
            {car.details}
          </h2>
        </div>
      </div>

      {/* Car Image and Details */}
      <div className="max-w-[360px] mx-auto p-4">
        <div className="border rounded-xl border-[#EEEEEE] overflow-hidden">
          <div className="p-4">
            <span className="bg-[#EFE3F5] text-[#7800B0] text-md font-semibold py-2 px-4 rounded-2xl">
              {car.time}
            </span>

            <div className="aspect-[4/3] relative">
              <Image
                src={car.image || "/placeholder.svg"}
                alt={car.name}
                layout="responsive"
                width={500} // Adjust the width as per your needs
                height={300} // Adjust the height as per your needs
                className="object-contain w-full h-full"
              />
            </div>

            {/* Deal Summary */}
            <div className="text-sm text-[#282828] mt-5 rounded-2xl bg-[#EFE3F5] p-5">
              <p className="font-semibold text-md">Deal Summary</p>
              <div className="flex justify-between">
                <ul className="list-none mt-2 space-y-2">
                  <li>• {car.dealDuration} months</li>
                  <li>• {car.mileage} miles/year</li>
                  <li>• ${car.amountDue} due at signing</li>
                </ul>
                <ul className="list-none mt-2 space-y-2 text-[#7800B0]">
                  <li
                    className="px-[6px] rounded-2xl"
                    style={{ background: "rgba(120, 0, 176, 0.10)" }}
                  >
                    Discount: {car.discount}%
                  </li>
                  <li
                    className="px-[6px] rounded-2xl"
                    style={{ background: "rgba(120, 0, 176, 0.10)" }}
                  >
                    MSRP: ${car.msrp}
                  </li>
                </ul>
              </div>
              <p className="font-semibold text-lg text-[#7800B0] text-center mt-4">{`From ${car.price}/mo + tax`}</p>
            </div>

            {/* Buttons */}
            <div className="flex justify-between mt-4">
              <Button
                className="px-8 py-2 bg-[#7800B0] text-white rounded-full text-sm border-2"
                onClick={togglePopup}
              >
                More Details
              </Button>
              <button className="px-8 py-1 border-2 border-[#7800B0] text-[#7800B0] hover:bg-[#7800B0] hover:text-white rounded-full text-sm transition duration-300">
                Customize
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Popup for More Details */}
      {isPopupOpen && (
        <div className="fixed inset-0  bg-opacity-30 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white text-black rounded-lg p-6 w-[400px] space-y-6 shadow-lg">
            <h2 className="text-xl font-bold mb-4">More Details: {car.name}</h2>
            <p>
              <strong>Interior Color:</strong> {car.interiorColor}
            </p>
            <p>
              <strong>Vehicle Located In:</strong> {car.location}
            </p>
            <p>
              <strong>Available To:</strong> {car.availableTo}
            </p>
            <p>
              <strong>Car Type:</strong> {car.time}
            </p>
            <p>
              <strong>Vehicle Notes:</strong> {car.vehicleNotes}
            </p>
            <p>
              <strong>Options:</strong>
            </p>
            <ul>
              {Array.isArray(car.options) && car.options.length > 0 ? (
                car.options.map((option, index) => (
                  <li key={index}>{option}</li>
                ))
              ) : (
                <li>No options available</li>
              )}
            </ul>
            <p>
              <strong>Vendor Notes:</strong> {car.vendorNotes}
            </p>

            <Button
              className="mt-4 px-4 py-2 bg-[#7800B0] text-white rounded-full"
              onClick={togglePopup}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarDetailPage;
