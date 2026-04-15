import React from "react";
import Image from "next/image";

interface NewCarHeroProps {
  title?: string;
  imageSrc?: string;
  imageAlt?: string;
}

const NewCarHero: React.FC<NewCarHeroProps> = ({
  title = "Get New Cars",
  imageSrc = "/Rectangle 17.svg",
  imageAlt = "Red Used Car",
}) => {
  return (
    <div className="bg-[#EFE3F5] py-16 relative overflow-visible">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-10 font-geist-mono">{title}</h1>
      </div>

      <div className="relative w-full">
        {/* Full-width Image */}
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={1920} // Adjust to the typical width of your images, e.g. 1920 for full screen
          height={600} // Adjust height to match your design/aspect ratio
          className="w-screen relative z-10 -mb-20 object-cover"
          style={{ height: "auto" }} // Optional, helps with responsiveness
          priority // Use this if it's above the fold, remove if not
        />

        {/* Purple bar overlapping at bottom */}
        <div className="absolute inset-x-0 bottom-0 max-md:bottom-5 h-[40px] sm:h-[70px] lg:h-[100px] 2xl:h-[120px] bg-[#7800B0] shadow-lg z-0 -mb-8 sm:-mb-10 md:-mb-1 " />
      </div>
    </div>
  );
};

export default NewCarHero;
