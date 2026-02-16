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
        <section className="py-12 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <h3 className="text-center text-2xl sm:text-3xl font-bold text-[#282828] mb-3">Brands we work with</h3>
                <div className="w-16 sm:w-28 border-b-4 border-[#7800B0] mx-auto mb-8"></div>

                <p className="text-center text-[#626262] mb-8 max-w-2xl mx-auto">
                    We partner with trusted manufacturers and dealers to bring you a wide
                    selection of certified and inspected vehicles. Browse by brand to find
                    models you trust from established automakers.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
                    {logos.map((logo) => (
                        <div
                            key={logo.name}
                            className="flex items-center justify-center p-3 bg-white rounded-lg shadow-sm h-20 w-28 sm:h-24 sm:w-36 md:h-28 md:w-40"
                        >
                            <Image
                                src={logo.imageUrl}
                                alt={logo.name}
                                width={160}
                                height={80}
                                className="object-contain w-full h-full"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default BrandsSection;
