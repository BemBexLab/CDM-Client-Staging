import Image from "next/image";

export default function HowItsWorkUsedCar() {
  return (
    <section className="max-w-[1611px] mx-auto min-h-[765px] flex items-start justify-center px-6 relative pt-6 md:pt-10 lg:pt-16 overflow-visible mt-30">
      {/* Purple background container */}
      <div className="relative bg-[#EFE3F5] w-full lg:max-w-[1000px] min-h-[500px] rounded-lg flex flex-col justify-center items-center px-6 py-12 -mt-20 lg:-mt-32">
        {/* Heading and subtext */}
        <div className="flex flex-col items-start gap-4 z-10 mb-10 w-full px-4 lg:px-[10rem] text-left">
          <h2 className="text-[#282828] font-geist-mono font-bold text-[36px] md:text-[42px] capitalize">
            How it works
          </h2>
          <p className="text-[#626262] font-geist-mono text-[16px] md:text-[20px] font-normal">
            Three easy steps to value your car.
            <div className="w-36 h-1 bg-[#7800B0] mt-2 rounded-full" />
          </p>
          
        </div>

        {/* Timeline steps */}
        <div className="relative w-full max-w-4xl flex flex-col items-center lg:flex-row justify-between">
          {/* Solid line between circles */}
          <div className="hidden lg:block absolute top-5 left-[16.6%] right-[16.6%] h-[2px] bg-[#7800B0] z-0" />

          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className="relative z-10 flex flex-col items-center text-center lg:w-1/3 px-4"
            >
              {/* Circle number */}
              <div className="bg-[#7800B0] text-white w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold mb-4 z-10 relative">
                0{step}
              </div>

              {/* Text for each step */}
              <div className="text-[#282828] max-w-xs">
                <h3 className="font-semibold text-lg mb-1 font-geist-mono">
                  {step === 1 && "Tell us about the car"}
                  {step === 2 && "Receive an estimate"}
                  {step === 3 && "Get ready to buy or sell"}
                </h3>
                <p className="text-sm text-[#626262]">
                  {step === 1 &&
                    "Enter details about the vehicle you're interested in to get its value."}
                  {step === 2 &&
                    "We generate an estimated price range based on millions of listings."}
                  {step === 3 &&
                    "Track the car’s value and make smarter decisions."}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Car Image */}
      <div className="absolute left-0 top-[550px]  md:top-[550px] lg:top-[250px] lg:w-[600px] w-[320px] h-auto pointer-events-none select-none">
        <Image
          src="/UsedCarsValue/png-transparent-hyundai-bmw-used-car-hatchback-voitur-mercedes-compact-car-sedan-car 1.png"
          alt="Car Image"
          width={600}
          height={600}
          priority
          style={{ objectFit: "contain" }}
        />
      </div>
    </section>
  );
}
