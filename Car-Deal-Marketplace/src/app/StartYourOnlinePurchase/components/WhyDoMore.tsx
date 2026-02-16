import React from "react";
import Image from "next/image";

type Feature = {
  logo: string;
  title: string;
  description: string;
};

type WhyChooseProps = {
  title?: string;
  features?: Feature[];
};

// ✅ Only 3 cards included
const defaultFeatures: Feature[] = [
  {
    logo: "/StartYourOnlinePurchase/image 27 (traced).png",
    title: "Do the legwork from home",
    description: "Value your trade-in and even reserve a car, 100% online.",
  },
  {
    logo: "/StartYourOnlinePurchase/image 25 (traced).png",
    title: "Save time by booking a test drive",
    description:
      "Book an appointment to test drive whenever works best for you.",
  },
  {
    logo: "/StartYourOnlinePurchase/image 26 (traced).png",
    title: "Head to the dealer prepared",
    description:
      "Buy confidently with full vehicle history and pricing details ahead of time.",
  },
];

const WhyDoMore: React.FC<WhyChooseProps> = ({
  title = "Why do more online before going to the dealer?",
  features = defaultFeatures,
}) => {
  return (
    <section className="flex max-w-full md:max-w-[1612px] mx-auto flex-col items-center gap-12 px-4 md:px-0 mt-20">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2 rounded-lg">
        {/* Section Title */}
        <div className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize">
          {title}
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </div>

        {/* Feature Cards Grid - Adjusted to 3 columns on large screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full px-4 md:px-8">
          {features.map(({ logo, title, description }) => (
            <div
              key={title}
              className="flex flex-col items-center text-center p-6"
            >
              <Image
                src={logo}
                alt={title}
                width={64} // Equivalent to w-16 (16 x 4 = 64px)
                height={64} // Equivalent to h-16 (16 x 4 = 64px)
                className="mb-4 object-contain"
                // Optionally, you can add 'priority' or other Image props
              />
              <div className="text-[#282828] font-bold text-lg md:text-xl mb-2 font-geist-mono">
                {title}
              </div>
              <p className="text-[#555] text-sm md:text-base font-normal font-geist-mono md:w-[300px]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyDoMore;
