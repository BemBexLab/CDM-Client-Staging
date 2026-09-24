import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiPhone } from "react-icons/fi";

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
                <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 mb-10 font-geist-mono">
                    Vehicle Deals Made Easy
                    <br />
                    via <span className="text-[#7800B0]">Car Deal Marketplace</span>
                </h1>
            </div>
            <div className="text-center">
                <h2 className="text-sm xl:text-lg text-gray-500 mb-10 font-geist-mono">
                    Connecting Buyers, Sellers, and
  <br />
  Trusted Third-Party Shipping Partners
                </h2>
            </div>
            <div className="button-center justify-center flex gap-2">
                <Link
                    href="/Shipping/Contact"
                    className="bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white px-10 py-3 rounded-full text-sm font-medium hover:bg-[#5e0080] transition duration-300 inline-flex items-center justify-center"
                >
                    Shipping
                </Link>
                <a
                    href="tel:+18667827519"
                    aria-label="Call (866) 782-7519"
                    className="bg-transparent border border-[#7800B0] text-[#7800B0] px-6 py-3 rounded-full text-sm font-medium hover:bg-gradient-to-r from-[#7E05C0] to-[#970FE2] hover:text-white transition duration-300 inline-flex items-center justify-center"
                >
                    <FiPhone className="inline mr-2" />
                    (866) 782-7519
                </a>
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
