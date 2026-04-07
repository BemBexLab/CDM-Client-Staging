import React from "react";
import Image from 'next/image';

type Feature = {
  logo: string;
  title: string;
  description: string;
};

type WhyChooseProps = {
  title?: string;
  features?: Feature[];
};

const defaultFeatures: Feature[] = [
  {
    logo: "/Home/image 29 (traced).png",
    title: "Home Transparency",
    description:
      "Clear pricing, full history, and honest ratings so you know what you’re getting.",
  },
  {
    logo: "/Home/image 13 (traced).png",
    title: "Unbiased information",
    description:
      "Deal ratings, vehicle history, and financing help you make the best decision for you.",
  },
  {
    logo: "/Home/image 14 (traced).png",
    title: "Largest selection",
    description:
      "Car deal market place brings you the most inventory so you can find your dream car at the best price.",
  },
  {
    logo: "/Home/image 15 (traced).png",
    title: "More ways to buy & sell",
    description:
      "Do more from home (if you want to)! Visit the dealer or buy and sell online.",
  },
];

const WhyChoose: React.FC<WhyChooseProps> = ({
  title = "Why choose Car Deal Marketplace",
  features = defaultFeatures,
}) => {
  return (
    <section className="flex max-w-full md:max-w-[1400px] mx-auto flex-col items-center gap-12 px-4 md:px-0">
      <div className="flex w-full max-w-[1586px] flex-col items-center gap-5 px-2 rounded-lg">
        {/* Section Title */}
        <div className="self-stretch text-[#282828] text-center font-geist-mono text-[36px] md:text-[42px] font-bold capitalize">
          {title}
        </div>
        <div className="w-[240px] border-t-4 border-[#7800B0] mx-auto mb-7" />


        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full px-2 md:px-8">
          {features.map(({ logo, title, description }) => (
            <div
              key={title}
              className="font-geist-mono flex flex-col items-center text-center p-2 py-8 rounded-lg border border-[#EEEEEE] hover:bg-[#F5F1FF] transition-colors"
            >
              <Image
                src={logo}
                alt={title}
                width={64} // Set your width
                height={64} // Set your height
                className="mb-4 object-contain"
              />
              <div className="text-[#282828] font-bold text-lg md:text-xl mb-2 font-geist-mono">
                {title}
              </div>
              <p className="text-[#555] text-sm md:text-base font-normal font-geist-mono">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChoose;
