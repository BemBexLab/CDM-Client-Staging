"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { CarListing } from "@/app/Data/NewCarData";

const tabs = [
  "Look & feel",
  "Performance",
  "Form & function",
  "Technology",
  "Safety",
  "Cost-effectiveness"
];

interface CarArchiveHero5Props {
  car: CarListing;
}

export default function CarArchiveHero5({ car }: CarArchiveHero5Props) {
  const [activeTab, setActiveTab] = useState<string>("Look & feel"); // Set default tab to "Look & feel"
  const [progress, setProgress] = useState<number>(0); // State for progress bar percentage

  // Set progress based on the expert review of the default tab when the component is first rendered
  useEffect(() => {
    setProgress(Number(car.expertreviews[activeTab]) * 10); // Set the progress for the default tab
  }, [car.expertreviews, activeTab]);

  const handleTabClick = (tab: string) => {
    setActiveTab(tab); // Set the active tab
    setProgress(Number(car.expertreviews[tab]) * 10); // Set the progress based on the expert review score (1 to 10)
  };

  return (
    <section className="w-full flex flex-col bg-white py-12 px-5 lg:px-30">
      {/* Stepper/Tabs */}
      <div className="w-full flex flex-wrap md:flex-nowrap gap-3 md:gap-10 mb-10">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabClick(tab)} // Handle button click
            className={`
              flex-1 min-w-[calc(33.333%-12px)] sm:min-w-0 text-center px-2 py-2 md:px-3 md:py-3 rounded-full font-semibold transition
              ${activeTab === tab
                ? "bg-[#7800B0] text-white font-bold"
                : "bg-[#EBEBEB] text-[#606060] font-semibold"
              }
              text-[12px] lg:text-[14px]
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Progress Bar LEFT-aligned */}
      <div className="w-full flex flex-col items-start">
        <div className="w-full max-w-[350px] mt-1 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-full h-3 bg-[#ececec] rounded-full relative overflow-hidden">
              <div
                className="h-3 bg-[#7800B0] rounded-full absolute left-0 top-0"
                style={{ width: `${progress}%` }} // Adjust width based on the review score
              />
            </div>
            <span className="text-[#222] font-bold text-[22px] ml-2">
              {progress / 10}/10
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: text + image */}
      <div className="w-full flex flex-col md:flex-row gap-10 md:gap-16 mt-1 items-center">
        {/* Left Content */}
        <div className="flex-1 text-left">
          <p className="text-[15px] text-[#222] mb-7 font-normal">
            Volkswagen hasn’t redesigned the Jetta since the 2019 model year, when the automaker replaced a clean, simple, and timeless design with one wearing unresolved detailing that made it look cheap. A refresh in 2022 just made things worse.
          </p>
          <p className="text-[15px] text-[#222] mb-7 font-normal">
            Now, for the 2025 model year, that problem is resolved with new front and rear styling, revised wheel designs, and fresh paint colors, like the Monterey Blue Pearl paint seen on our test car (Monument Gray is the other new color for 2025). The rear overhang remains excessive, but the styling modifications emphasize the car’s width, visually widening and lowering it for a more appealing and premium appearance.
          </p>
        </div>
        {/* Right: Image */}
        <div className="flex-1 flex items-center justify-center w-full md:w-auto">
          <div className="w-full max-w-[650px] h-[170px] md:h-[250px] overflow-hidden rounded-3xl">
            <Image
              src={car.images[0]}
              alt={`${car.year} ${car.make} ${car.model}`}
              width={630}
              height={350}
              className="w-full h-full object-cover rounded-3xl"
              priority
            />
          </div>
        </div>
      </div>

      <div className="pt-2">
        <p className="text-[15px] text-[#222] mb-7 font-normal">
          The interior also gets an upgrade with what VW claims are nicer materials and a redesigned dashboard. An 8-inch touchscreen infotainment system and dual-zone automatic climate control system are now standard, but the latter includes distracting and frustrating touch-sensitive controls. Fortunately, many people can set it and forget it unless they need the defrost and defog functions.
        </p>
        <p className="text-[15px] text-[#222] mb-7 font-normal">
          Volkswagen offers the 2025 Jetta in S, Sport, SE, and SEL trim levels. The GLI is a separate Jetta model due to its performance-tuned nature. Prices for the standard Jetta lineup range from $21,995 to $29,000, not including the $1,225 destination charge. Our Jetta SEL test car carried a manufacturer’s suggested retail price (MSRP) of $30,225 with destination.
        </p>
        <p className="text-[15px] text-[#222] mb-2 font-normal">
          We’re fans of Volkswagen&apos;s styling changes, and the interior is nicer than before. Plenty of plastic remains in the cabin, but that’s to be expected of an entry-level car. Still, in SEL trim, the Jetta boasts leather upholstery, ambient interior lighting, upgraded digital instrumentation, and additional comfort features that pay dividends no matter the season.
        </p>
      </div>

      {/* Published By / Author Box */}
      <div className="w-full max-w-[1100px] bg-[#ede4f7] rounded-2xl md:flex flex-row items-center gap-5 px-6 py-6 mt-12">
        <Image
          src="/CarDetailArchive/Headshot_Wardlaw_2024_Final_Close 1.png"
          alt="Christian Wardlaw"
          width={140}
          height={140}
          className="w-[140px] h-[140px] object-cover shrink-0 max-md:mb-2"
        />
        <div>
          <div className="font-medium text-[15px] mb-1 text-[#46435c]">
            Published Feb 19, 2025 by Christian Wardlaw
          </div>
          <div className="text-[14px] text-[#656176] leading-snug">
            Christian Wardlaw has 25 years of experience reviewing cars and has served in editorial leadership roles with Edmunds, J.D. Power, the New York Daily News, Autobytel, and Vehix. Chris prefers to focus on the cars people actually buy rather than the cars about which people dream, and emphasizes the importance of fuel economy and safety as much as how much fun a car is to drive. Chris is married to an automotive journalist, is the father of four daughters, and lives in Southern California.
          </div>
        </div>
      </div>
    </section>
  );
}
