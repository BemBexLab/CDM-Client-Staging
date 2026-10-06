import React from "react";
import Image from "next/image";

interface AboutUsHeroProps {
  title?: string;
  imageSrc?: string;
  imageAlt?: string;
  bgImageSrc?: string; // Added prop for the background image
}

const AboutUsHero: React.FC<AboutUsHeroProps> = ({
  title = "About Us",
  imageSrc = "/HeroSectionsMainImages/Group 71.webp",
  imageAlt = "Red Used Car",
  bgImageSrc = "/aboutusbg.webp", // Replace with your actual background image path
}) => {
  return (
    <div 
      className="bg-cover bg-center bg-no-repeat py-16 relative overflow-visible"
      style={{ backgroundImage: `url(${bgImageSrc})` }}
    >
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-10 font-geist-mono">
          <span className="text-gray-900">About</span>
          <span className="text-[#7800B0]"> Us</span>
          <div className="w-24 h-1 bg-[#7800B0] mx-auto mt-2 rounded-full"></div>
        </h1>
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
        
        {/* Purple bar removed as requested */}
      </div>
    </div>
  );
};

export default AboutUsHero;