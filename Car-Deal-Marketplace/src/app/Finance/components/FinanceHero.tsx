'use client';

import Image from "next/image";
import Button from "../../../components/Button";
// import { useState } from "react";

export default function FinanceHero() {
  // const [activeTab, setActiveTab] = useState<"Buy" | "Sell/Trades">("Buy");

  // const handleTabClick = (tab: "Buy" | "Sell/Trades") => {
  //   setActiveTab(tab);
  // };

  return (
    <section className="relative w-full lg:h-[380px] bg-[#EFE3F5] lg:bg-transparent">
      {/* Background split (only for large screens) */}
      <div className="hidden lg:flex absolute top-0 left-0 w-full h-full z-0">
        <div className="w-14/15 bg-[#EFE3F5]" />
        <div className="w-1/15 bg-[#7800B0]" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row h-full px-6 md:px-16 lg:px-32 pt-10 lg:pt-20 gap-10 lg:gap-0 max-lg:py-10">
        {/* Left content */}
        <div className="flex flex-col items-start gap-5 max-w-[700px]">
          {/* Title */}
          <div className="">
            <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-black leading-tight capitalize font-geist-mono">
              Shop With Real Rates
              <br className="hidden lg:inline" />

              <span> In Hand.</span>
            </h1>
          </div>

          {/* CTA Button and Text */}
          <div className="flex items-center gap-6 mt-4 flex-wrap">
            <Button className="bg-[#7800B0] text-white px-6 py-3 rounded-full text-base shadow-md border-[1px] ">
              Get Pre-qualified
            </Button>
            <p className="text-[#7800B0] text-base font-medium underline underline-offset-3 decoration-[1px]" >
              Already-qualified? Retrieve your offer
              
            </p>
          </div>
        </div>

        {/* Car image */}
<div className="absolute top-[220px] sm:top-[100px] md:top-20 lg:top-22 2xl:-top-20 right-0 w-full h-[300px] sm:h-[400px] md:h-[450px] lg:h-[500px] xl:h-[600px] 2xl:h-[700px] pointer-events-none">
  <div className="relative w-full h-full">
    <Image
      src="/Finance/pngimg.com - porsche_PNG10622 1.png"
      alt="Car Image"
      fill
      className="object-contain object-right"
      priority
    />
  </div>
</div>

      </div>
    </section>
  );
}
