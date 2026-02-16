"use client";

import Image from "next/image";
import { CarListing } from "@/app/Data/NewCarData"; // Adjust the import path as needed

interface CarArchiveHero4Props {
  car: CarListing;
}
export default function CarArchiveHero4({ car }: CarArchiveHero4Props) {
  return (
    <section className="w-full flex justify-center py-16 bg-white">
  <div className="w-full flex flex-col md:flex-row items-center md:items-center gap-3 px-5 lg:px-30">
    {/* Text Column */}
    <div className="flex-1 text-left">
      <p className="text-[15px] text-[#222] mb-7">
        If you&apos;re concerned about new car prices, take a close look at the 2025 Volkswagen Jetta.
      </p>
      <p className="text-[15px] text-[#222] mb-7">
        At a base price under $23,500, the 2025 Volkswagen Jetta offers plenty of passenger space, a large trunk, and a fuel-efficient engine with plenty of zip. This year, Volkswagen tweaks this compact sedan’s styling, improves the interior, upgrades the handling, and adds more standard technology. Driving enthusiasts will appreciate the affordable Sport trim and the continued existence of the Volkswagen Jetta GLI, which still offers a manual transmission. This review is based on our experience with the Jetta SEL, which looks and feels more upscale than its price.
      </p>
      <p className="text-[15px] text-[#222]">
        Verdict: While the changes to the 2025 VW Jetta are appealing, some are missteps, such as the touch-sensing climate control system interface. Also, the Jetta isn’t a leader in its segment regarding safety ratings. Nevertheless, its sensible German design and engineering shine through, giving it a distinctive driving experience unlike other compact cars.
      </p>
    </div>

    {/* Image Column */}
    <div className="flex-1 flex items-center justify-center w-full md:w-auto">
      <div className="w-full max-w-[650px] min-h-[250px] overflow-hidden rounded-3xl">
        <Image
          src={car.images[0]} // Use the first image from car.images array
          alt={`${car.year} ${car.make} ${car.model}`}
          width={630}
          height={350}
          className="w-full h-full object-cover rounded-3xl"
          priority
        />
      </div>
    </div>
  </div>
</section>

  );
}
