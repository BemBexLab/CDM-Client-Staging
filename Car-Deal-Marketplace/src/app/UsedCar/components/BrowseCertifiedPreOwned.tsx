import React from "react";
import Image from "next/image";

const BrowseCertifiedPreOwned = () => {
  const logos = [
    { name: "Ford", imageUrl: "/UsedCars/image 16.png" },
    { name: "Chevrolet", imageUrl: "/UsedCars/image 17.png" },
    { name: "Jeep", imageUrl: "/UsedCars/image 18.png" },
    { name: "Dodge", imageUrl: "/UsedCars/image 19.png" },
    { name: "Toyota", imageUrl: "/UsedCars/image 20.png" },
    { name: "Honda", imageUrl: "/UsedCars/image 21.png" },
    { name: "BMW", imageUrl: "/UsedCars/image 22.png" },
    { name: "GMC", imageUrl: "/UsedCars/image 23.png" },
  ];

  return (
    <div className="md:py-16 w-full">
      <div className="max-w-5xl mx-auto text-center px-2 sm:px-6">
        {/* Title */}
        <h2 className="text-[#282828] font-geist-mono font-bold text-[28px] sm:text-[36px] md:text-[42px] mb-6">
          Browse Certified Pre-Owned Vehicles
          <div className="w-16 sm:w-28 border-b-4 border-[#7800B0] mx-auto mb-7"></div>
        </h2>
        

        {/* Paragraph */}
        <p className="text-[#626262] font-geist-mono text-[16px] font-normal mb-10 max-w-2xl mx-auto">
          CPO vehicles benefit from that extra assurance that the vehicle you are buying is free of defects. In the event that you have a problem, the manufacturer or dealer will often provide repairs free of charge or at a limited cost.
        </p>

        {/* Logos Grid */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-6">
          {logos.map((logo) => (
            <div
              key={logo.name}
              className="
                flex items-center justify-center
                h-16 w-16 sm:h-24 sm:w-24 md:h-32 md:w-32
                
                transition-all
              "
            >
              <Image
                src={logo.imageUrl}
                alt={logo.name}
                width={128}
                height={128}
                className="object-contain w-full h-full"
              />
            </div>
          ))}
          {/* Browse All CPO button at end of grid on all screens */}
          <div className="flex items-center justify-center h-16 w-32 sm:h-24 sm:w-36 md:h-32 md:w-40 ml-2">
            <button className="text-[#7800B0] font-semibold text-base whitespace-nowrap hover:underline transition">
              Browse All CPO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrowseCertifiedPreOwned;
