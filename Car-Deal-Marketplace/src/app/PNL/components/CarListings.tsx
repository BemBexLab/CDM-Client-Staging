// CarListingsComponent.tsx

import React from "react";
import Image from "next/image";
import Link from "next/link"; // Import Link from next/link
import { PNLcarListings } from '../../Data/PNLDealCarData';  // Corrected import

const CarListingsComponent: React.FC = () => {
  return (
    <div className="max-w-[1300px] mx-auto p-4 m-10">
      {/* Filter Button */}
            <div className="mb-6">
               <button className="flex items-center gap-2 text-[#7800B0] font-semibold text-xl">
            {/* Replace with Image component */}
            <div className="relative w-7 h-7">
              <Image
                src="/PreNegociatedDeals/mage_filter-fill.png" // Replace with the correct image path
                alt="Filter"
                layout="fill"
                objectFit="contain"
              />
            </div>
            Filter
          </button>
            </div>
      {/* Car Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PNLcarListings.map((car) => (
          <Link key={car.id} href={`/PNL/${car.id}`}> {/* Wrap each card with Link */}
            <div className="rounded-xl border border-[#EEEEEE] overflow-hidden hover:shadow-lg cursor-pointer">
              {/* Availability Badge */}
              <div className="p-3 pb-0">
                <span className="inline-flex items-center text-md font-semibold text-[#7800B0] rounded-3xl px-4 py-2">
                  {car.availability.count} {car.availability.status}
                </span>
              </div>

              {/* Car Image */}
              <div className="px-3 pb-3">
                <div className="aspect-[4/3] relative">
                  <Image
                    src={car.image || "/placeholder.svg"}
                    alt={car.name}
                    fill
                    className="object-contain"
                  />
                </div>
              </div>

              {/* Car Details */}
              <div className="px-3">
                <div>
                  <h3 className="font-semibold text-md text-[#282828] mb-1 leading-tight text-center">{car.name}</h3>
                  <p className="text-xs text-[#282828] text-center">{car.details}</p>
                </div>

                <div className="bg-black w-full h-[0.5px] my-4 "  />

                {/* Pricing */}
                <div className="space-y-1 text-center mb-2">
                  <p className="font-semibold text-md text-[#282828]">From {car.price} per month</p>
                  <p className="text-xs text-[#282828] leading-tight whitespace-pre-line">{car.financing}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CarListingsComponent;
