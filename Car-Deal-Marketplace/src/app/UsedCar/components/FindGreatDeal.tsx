import Image from "next/image";

const FindGreatDeal = () => {
  return (
    <section className="relative flex flex-col lg:flex-row items-center w-full   bg-white overflow-hidden">
      {/* Left Section */}
      <div className="flex flex-col gap-5 w-full lg:max-w-[55%] z-10 px-6 md:pl-10">
        {/* Heading */}
        <div className="flex flex-col items-start gap-2">
          <h2 className="text-[#282828] text-[32px] lg:text-[42px] font-bold font-['Helvetica Now Display']">
            Find A Great Deal...And So Much More
          </h2>
          <div className="w-[120px] h-[4px] bg-[#7800B0]"></div>
        </div>

        {/* Paragraph */}
        <p className="text-[#626262] font-geist-mono text-[16px] md:text-[16px] font-normal leading-relaxed">
          See every car’s deal rating, from great to overpriced, along with free hard-to-find info like numbers of owners and accident history.
        </p>

        {/* Icons Row */}
        <div className="flex flex-wrap gap-x-12 gap-y-6">
          {/* Icon 1 */}
          <div className="flex items-center gap-4 min-w-[180px]">
            <div className="w-[56px] h-[56px] lg:w-[72px] lg:h-[72px]">
              <Image src="/UsedCars/mdi_deal.png" alt="Great Deal" width={72} height={72} className="w-full h-full object-contain" />
            </div>
            <p className="text-[#282828] text-[16px] lg:text-[18px] font-semibold">Great Deal</p>
          </div>

          {/* Icon 2 */}
          <div className="flex items-center gap-4 min-w-[180px]">
            <div className="w-[56px] h-[56px] lg:w-[72px] lg:h-[72px]">
              <Image src="/UsedCars/mdi_deal (1).png" alt="One Owner" width={72} height={72} className="w-full h-full object-contain" />
            </div>
            <p className="text-[#282828] text-[16px] lg:text-[18px] font-semibold">One Owner</p>
          </div>

          {/* Icon 3 */}
          <div className="flex items-center gap-4 min-w-[180px]">
            <div className="w-[56px] h-[56px] lg:w-[68px] lg:h-[68px]">
              <Image src="/UsedCars/mdi_deal (2).png" alt="Accident Check" width={68} height={68} className="w-full h-full object-contain" />
            </div>
            <p className="text-[#282828] text-[16px] lg:text-[18px] font-semibold">Accident Check</p>
          </div>
        </div>
      </div>

      {/* Right Image Section */}
      <div className="w-full lg:w-[45%] flex justify-end items-end mt-10 lg:mt-0">
        <div className="w-full flex justify-end">
          <Image
            src="/UsedCars/Group 22.webp"
            alt="Car Image"
            width={900}
            height={700}
            priority
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
};

export default FindGreatDeal;
