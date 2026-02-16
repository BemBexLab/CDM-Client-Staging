'use client';

import Image from "next/image";

export default function PriceTrendHero() {
  return (
    <section className="relative w-full bg-[#EFE3F5] lg:bg-transparent">
      <div className="bg-[#EFE3F5] relative z-10 flex flex-col lg:flex-row h-full px-6 md:px-16 lg:px-32 pt-10 lg:pt-20 gap-10 lg:gap-0 pb-20 lg:pb-20">
        {/* Left content */}
        <div className="flex flex-col items-start gap-5 max-w-[700px]">
          <div>
            <h1 className="text-[#282828] text-[32px] sm:text-[40px] md:text-[48px] lg:text-[48px] xl:text-[56px] font-bold leading-tight capitalize lg:whitespace-nowrap">
              Explore used car pricing trends
            </h1>
          </div>
          <div>
            <h2 className="text-[#282828] text-[14px] sm:text-[18px] md:text-[20px] lg:text-[26px] font-bold capitalize font-['Helvetica Now']">
              Prices jumped over the last 30 days
            </h2>
          </div>
          <div>
            <h3 className="text-[#282828] text-[32px] sm:text-[40px] md:text-[48px] lg:text-[56px] font-bold capitalize font-['Helvetica Now']">
              +2.28%
            </h3>
          </div>
          <div>
            <p className="text-[#282828] text-[14px] sm:text-[16px] md:text-[16px] lg:text-[16px] leading-tight">
              We track the prices of millions of used cars yearly. Why? So you can stay up-to-date with market trends if you want to sell, buy, or research a specific vehicle.
            </p>
          </div>
        </div>

        {/* Car image */}
       {/* Car image */}
<div className="absolute right-0 w-full pointer-events-none 
  h-[400px] sm:h-[400px] md:h-[400px] lg:h-[500px] xl:h-[600px] 2xl:h-[700px]
  top-[300px] sm:top-[280px] md:top-[300px] lg:top-[250px] xl:top-[150px] 2xl:top-[-10px]">
  <div className="relative w-full h-full">
    <Image
      src="/pricetrends/1280x960 1.png"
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
