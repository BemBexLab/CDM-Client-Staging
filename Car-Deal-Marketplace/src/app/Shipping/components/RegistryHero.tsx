import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiPhone } from "react-icons/fi";

interface NewCarHeroProps {
    title?: string;
    subtitle?: string;
    bgImageSrc?: string;
    carsImageSrc?: string;
}

const NewCarHero: React.FC<NewCarHeroProps> = ({
    title = "Vehicle Deals Made Easy via Car Deal Marketplace",
    subtitle = "Connecting Buyers, Sellers, and Trusted Third-Party Shipping Partners",
    bgImageSrc = "/ShippingHero.webp",
    carsImageSrc = "/herorightimageshippingpage.png",
}) => {
    return (
        <section className="relative bg-[#F5F0FF] py-8 md:py-24 overflow-hidden">
            {/* Full Background Image - Completely Clear */}
            <div className="absolute inset-0 z-0">
                <Image
                    src={bgImageSrc}
                    alt="Hero background"
                    fill
                    className="object-cover"
                    priority
                />
            </div>

            {/* Added: Little white opacity/gradient from the left side */}
            <div className="absolute inset-0 z-[1] bg-gradient-to-r from-white/90 via-white/40 to-transparent pointer-events-none" />

            <div className="relative z-10 w-full">
                {/* Removed items-center so columns stretch to full height */}
                <div className="grid grid-cols-1 lg:grid-cols-2">
                    {/* Left Content */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-6">
                        <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-5xl 2xl:text-6xl font-bold text-gray-900 leading-tight drop-shadow-sm whitespace-nowrap">
                            Vehicle Deals Made Easy
                            <br />
                            via <span className="text-[#7800B0]">Car Deal Marketplace</span>
                        </h1>
                        
                        <p className="text-gray-700 text-base md:text-lg max-w-lg drop-shadow-sm">
                            Connecting Buyers, Sellers, and
                            <br />
                            Trusted Third-Party Shipping Partners
                        </p>

                        <div className="flex flex-wrap gap-4 pt-4">
                            <Link
                                href="/Shipping/Contact"
                                className="bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white px-8 py-3 rounded-full text-sm font-medium hover:shadow-lg hover:scale-105 transition duration-300 inline-flex items-center justify-center"
                            >
                                Shipping
                            </Link>
                            <a
                                href="tel:+18667827519"
                                aria-label="Call (866) 782-7519"
                                className="bg-white border-2 border-[#7800B0] text-[#7800B0] px-6 py-3 rounded-full text-sm font-medium hover:bg-[#7800B0] hover:text-white transition duration-300 inline-flex items-center justify-center gap-2"
                            >
                                <FiPhone className="inline" />
                                (866) 782-7519
                            </a>
                        </div>
                    </div>

                    {/* Right Content - Changed to min-h so it stretches and anchors to the bottom */}
                    <div className="relative w-full min-h-[200px] md:min-h-[400px] lg:min-h-[500px]">
                        {/* Background decorative circle */}
                        <div className="absolute top-1/2 right-0 transform -translate-y-1/2 w-[400px] h-[400px] md:w-[500px] md:h-[500px] bg-[#7800B0]/10 rounded-full blur-3xl" />
                        
                        {/* Single Car Image */}
                        <div className="absolute bottom-[0] md:bottom-[-99] right-0 w-full h-full">
                            <Image
                                src={carsImageSrc}
                                alt="Two cars - Mercedes and SUV"
                                fill
                                className="object-contain object-right object-bottom drop-shadow-2xl"
                                priority
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewCarHero;