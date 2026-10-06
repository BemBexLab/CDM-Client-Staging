import React from "react";
import Image from "next/image";

interface NewCarHeroProps {
  title?: string;
  imageSrc?: string;
  imageAlt?: string;
}

const AboutUsHero: React.FC<NewCarHeroProps> = ({
  title = "Get New Cars",
  imageSrc = "/Rectangle 17.svg",
  imageAlt = "Red Used Car",
}) => {
  return (
    <div className="bg-[url('/aboutusbg.webp')] bg-cover bg-center py-16 relative overflow-visible">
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
      </div>
    </div>
  );
};

export default AboutUsHero;