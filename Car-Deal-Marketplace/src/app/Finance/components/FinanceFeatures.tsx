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
    logo: "/Finance/credit_card_04a426110b4385cbda30cbc6354ab630646c18a47a0f8b85efac487f2d0cb99a 1.png",
    title: "No Impact on Your Credit Score",
    description: "So check out your options. Your credit won't budge!",
  },
  {
    logo: "/Finance/fast_clock_e60257e62879832cc1f895f2cdb6b5db5835afa34e93602575ef18de9591bf7f 1.png",
    title: "Only Takes Minutes",
    description:
      "Just enter a few basic details to instantly see your options",
  },
  {
    logo: "/Finance/chart_5a13f17abd730a90a56627daa51b8c0d87abe27cfcbc556a98e0b99aa4620a03 1.png",
    title: "Personalized Real Rates",
    description:
      "Know your real monthly payment before visiting the dealer",
  },
];

const FinanceFeatures: React.FC<WhyChooseProps> = ({
  // title = "Why do more online before going to the dealer?e",
  features = defaultFeatures,
}) => {
  return (
    <section className="flex max-w-full md:max-w-[1612px] mx-auto flex-col items-center gap-12 px-4 md:px-0 max-sm:mt-60 sm:mt-64 mt-40">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2 rounded-lg">
        {/* Feature Cards Grid - Adjusted to 3 columns on large screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full px-4 md:px-8">
          {features.map(({ logo, title, description }) => (
            <div
              key={title}
              className="flex flex-col items-center text-center  p-6 rounded-lg"
            >
              <Image
                src={logo}
                alt={title}
                width={64} // 16 * 4 = 64px (Tailwind w-16/h-16)
                height={64}
                className="mb-4 object-contain"
                style={{ width: "4rem", height: "4rem" }} // Optional: ensures exact sizing
              />
              <div className="text-[#282828] text-lg md:text-2xl mb-2 font-geist-mono">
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

export default FinanceFeatures;
