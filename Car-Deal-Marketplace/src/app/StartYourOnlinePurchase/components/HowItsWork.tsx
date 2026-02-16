import React from "react";

const HowItWork: React.FC = () => {
  return (
    <section className="flex flex-col items-center w-full px-4 md:px-0 mt-20">
      {/* Title */}
      <div className="text-center mb-12">
        <h2 className="text-[#282828] font-geist-mono font-bold text-[26px] md:text-[42px]">
          How It Works
        </h2>
        <p className="text-[#555] mt-2">Three easy steps to value your car.
          <div className="w-1/2 h-1 bg-[#7800B0] mx-auto mt-3" />
        </p>
        
      </div>

      {/* Timeline Steps */}
      <div className="relative w-full max-w-6xl px-4 md:px-12">
        {/* Center Line */}
        <div className="absolute top-[22px] left-0 right-0 h-[2px] bg-[#D6B4E7] z-0 mx-[210px] hidden lg:block" />

        {/* Step Items */}
        <div className="grid grid-cols-1 sm:grid-cols-3 text-center relative z-10 gap-y-12 ">
          {/* Step 1 */}
          <div className="flex flex-col items-center px-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#7800B0] text-white font-normal text-lg z-10 font-geist-mono">
              01
            </div>
            <h3 className="text-[#7800B0] font-semibold mt-4 mb-2 font-geist-mono text-2xl">
              Tell us about the car
            </h3>
            <p className="text-[#555] text-md max-w-[220px] font-geist-mono">
              Enter details about the vehicle you&apos;re interested in to get its value.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center px-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#7800B0] font-normal text-lg z-10 font-geist-mono">
              02
            </div>
            <h3 className="text-[#7800B0] font-semibold mt-4 mb-2 font-geist-mono text-2xl">
              Receive an estimate
            </h3>
            <p className="text-[#555] text-md max-w-[220px] font-geist-mono">
              Based on data from over 4 million listings we generate an estimated price range.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center px-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#7800B0] font-normal text-lg z-10 font-geist-mono">
              03
            </div>
            <h3 className="text-[#7800B0] font-semibold mt-4 mb-2 font-geist-mono text-2xl">
              Get ready to buy or sell
            </h3>
            <p className="text-[#555] text-md max-w-[220px] font-geist-mono">
              Track the car’s value and tap into market trends and insights for informed decision making.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWork;
