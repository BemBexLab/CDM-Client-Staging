"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "../../../components/Button";

export default function GetInstantOffer() {
  const router = useRouter();
  return (
    <section className="max-w-[1611px] mx-auto h-[600px] md:h-[715px] flex items-start justify-center px-6 relative pt-6 md:pt-10 lg:pt-16 overflow-visible mt-16">
      {/* The purple background container */}
      <div className="relative bg-[#EFE3F5] w-full lg:max-w-[1000px] max-[470px]:h-[300px] h-[389px] rounded-3xl flex flex-col justify-center items-center gap-6 px-8 py-12 text-center ">
        {/* Text content */}
        <div className="flex flex-col items-center gap-5 z-10">
          <h2 className="text-[#282828] font-geist-mono font-bold text-[26px] sm:text-[36px] md:text-[42px] capitalize">
            Get instant offers to sell your car
          </h2>
          <p className="text-[#626262] font-geist-mono text-[16px] md:text-[16px] font-normal ">
            Get offers in minutes. Choose to sell 100% online or to a local dealer.
          </p>
        </div>

        {/* Button */}
        <Button
          onClick={() => router.push("/SellMyCar")}
          className="bg-[#7800B0] text-white rounded-full  text-[16px] md:text-[20px] font-geist-mono capitalize hover:bg-[#5a0080] transition z-10"
        >
          Get Your Offer
        </Button>
      </div>

      {/* Car image overlapping left side */}
      <div className="absolute right-0 top-[380px] max-[470px]:top-[300px] sm:top-[350px] md:top-[250px] lg:w-[600px] w-[320px] h-auto pointer-events-none select-none">
        <Image
          src="/Home/Group 65.png"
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
