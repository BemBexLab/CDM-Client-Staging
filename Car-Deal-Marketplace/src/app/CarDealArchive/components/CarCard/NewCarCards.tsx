"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { carListings } from "../../../Data/NewCarData";

const dealIconMap = {
  "Great Deal": "/icons/Great Deal.svg",
  "Good Deal": "/icons/Good Deal.svg",
  "Fair Deal": "/icons/Fair Deal.svg",
  "High Priced": "/icons/High Priced.svg",
  "Overpriced": "/icons/Overpriced.svg",
  "Uncertain": "/icons/Uncertain.svg",
  "No Rating": "/icons/No Rating.svg",
} as const;

type DealKey = keyof typeof dealIconMap;

export default function NewCarCard() {
  const [currentPage, setCurrentPage] = useState(1);
  const [cardsPerRow, setCardsPerRow] = useState(3);

  useEffect(() => {
    const updateLayout = () => {
      const width = window.innerWidth;
      if (width >= 2700) setCardsPerRow(7);
      else if (width >= 2300) setCardsPerRow(6);
      else if (width >= 2100) setCardsPerRow(5);
      else if (width >= 1900) setCardsPerRow(4);
      else if (width >= 1280) setCardsPerRow(3);
      else if (width >= 1024) setCardsPerRow(2);
      else setCardsPerRow(1);
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  const CARDS_PER_PAGE = cardsPerRow * 4;
  const totalPages = Math.ceil(carListings.length / CARDS_PER_PAGE);

  const paginatedCars = carListings.slice(
    (currentPage - 1) * CARDS_PER_PAGE,
    currentPage * CARDS_PER_PAGE
  );

  const getPagination = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        Math.abs(i - currentPage) <= 1
      ) {
        pages.push(i);
      } else if (
        (i === currentPage - 2 && currentPage > 3) ||
        (i === currentPage + 2 && currentPage < totalPages - 2)
      ) {
        pages.push("...");
      }
    }
    return pages.filter((item, idx, arr) =>
      item === "..." ? arr[idx - 1] !== "..." : true
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Card Grid */}
      <div className="grid 
  grid-cols-1 
  sm:grid-cols-2
  md:grid-cols-1
  lg:grid-cols-2 
  xl:grid-cols-3 
  [@media(min-width:1900px)]:grid-cols-4 
  [@media(min-width:2100px)]:grid-cols-5 
  [@media(min-width:2300px)]:grid-cols-6 
  [@media(min-width:2700px)]:grid-cols-7 
  gap-6
  place-items-center
  w-full"
>
  {paginatedCars.map((car) => {
    // Type-safe deal icon access
    const dealKey = (car.deal in dealIconMap
      ? car.deal
      : "No Rating") as DealKey;
    const dealIcon = dealIconMap[dealKey];

    return (
      <Link
        href={`/CarDealArchiveDynamic/${car.id}`}
        key={car.id}
        className="block group"
        prefetch={false}
      >
        <div className="w-[300px] h-[350px] bg-white rounded-2xl overflow-hidden flex flex-col">
          {/* Car Image */}
          <div className="w-full h-[180px] relative">
            <Image
              src={car.images[0] || "/placeholder.svg"}
              alt={`${car.year} ${car.make} ${car.model}`}
              fill
              sizes="(max-width: 600px) 100vw, 300px"
              className="object-cover rounded-t-2xl"
            />
          </div>

          {/* Title and Content */}
          <div className="p-4 flex flex-col flex-grow">
            <h3 className="font-semibold text-[19px] leading-snug text-black mb-2">
              {car.title}
            </h3>
            {/* Price & Deal */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[22px] font-semibold text-[#7800B0]">
                {car.price}
              </span>
              <div className="flex items-center gap-1 ml-2">
                <Image
                  src={dealIcon}
                  alt={car.deal || "Deal icon"}
                  width={20}
                  height={20}
                  className="inline-block"
                />
                <span className="text-[16px] text-black font-medium">
                  {car.deal || "No Rating"}
                </span>
              </div>
            </div>
            {/* Mileage */}
            <div className="text-[14px] text-black font-semibold">
              Mileage {car.mileage}
            </div>
          </div>
        </div>
      </Link>
    );
  })}
</div>


      {/* Pagination */}
      <div className="flex gap-2 mt-10">
        {getPagination().map((page, i) =>
          page === "..." ? (
            <span
              key={`ellipsis-${i}`}
              className="px-3 py-2 text-[#7800B0] font-medium text-sm"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => setCurrentPage(Number(page))}
              className={`border border-[#7800B0] text-[#7800B0] font-medium text-sm rounded-md px-4 py-2 transition-colors ${
                currentPage === page
                  ? "bg-[#7800B0] text-white"
                  : "hover:bg-[#7800B0]/10"
              }`}
            >
              {String(page).padStart(2, "0")}
            </button>
          )
        )}
      </div>
    </div>
  );
}
