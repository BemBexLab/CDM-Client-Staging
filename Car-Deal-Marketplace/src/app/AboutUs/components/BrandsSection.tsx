import React from "react";
import Image from "next/image";

const BrandsSection: React.FC = () => {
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
        <section className="py-4 md:py-8 px-4 md:px-8 lg:px-16">
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 bg-[#F5F0FF] py-5 md:py-12 rounded-3xl overflow-hidden">
                
                {/* Background Image on the right with low opacity */}
                <div className="absolute right-0 top-[20%] md:top-[15%] bottom-[-10%] md:bottom-[-20%] w-[100%] md:w-[60%] opacity-10 pointer-events-none">
                    <Image
                        src="/aboutusbrandsectionbg.webp" // Replace with your actual background image path
                        alt="Background decoration"
                        fill
                        className="object-cover"
                    />
                </div>

                {/* Content Wrapper to ensure it stays above the background image */}
                <div className="relative z-10">
                    {/* Label with line */}
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <span className="text-[#7800B0] text-sm font-semibold uppercase tracking-wide">
                            BRANDS WE WORK WITH
                        </span>
                        <div className="w-12 h-0.5 bg-[#7800B0]"></div>
                    </div>

                    {/* Main Heading */}
                    <h3 className="text-center text-3xl sm:text-4xl font-bold text-[#1A1A1A] mb-4">
                        Brands we work with
                    </h3>

                    {/* Description */}
                    <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto text-sm sm:text-base">
                        We partner with trusted manufacturers and dealers to bring you a wide
                        selection of certified and inspected vehicles. Browse by brand to find
                        models you trust from established automakers.
                    </p>

                    {/* Logos Grid - Max 5 per row, centered */}
                    <div className="flex flex-wrap justify-center gap-4 sm:gap-6 max-w-5xl mx-auto">
                        {logos.map((logo) => (
                            <div
                                key={logo.name}
                                className="flex items-center justify-center rounded-2xl h-20 w-32 sm:h-24 sm:w-40 hover:shadow-md transition-shadow"
                            >
                                <Image
                                    src={logo.imageUrl}
                                    alt={logo.name}
                                    width={300}
                                    height={150}
                                    className="object-contain max-w-full max-h-full"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BrandsSection;