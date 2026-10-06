import Image from "next/image";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function GetInstantOffer() {
  return (
    <section className="w-full bg-white py-6 md:py-10 px-4 sm:px-6 lg:px-8">
      {/* Centered Purple Card */}
      <div className="max-w-6xl mx-auto rounded-3xl p-6 md:p-10 lg:p-12 relative overflow-hidden shadow-sm">
        
        {/* 1. Background Image Layer */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/Gemini_Generated_Image_shcrsqshcrsqshcr.jpg" // <-- REPLACE WITH YOUR ACTUAL IMAGE PATH
            alt="Background Image"
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* 2. Purple Gradient Overlay (Opacity reduced to make image clearly visible) */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-br from-[#F8F3FF]/40 via-[#F0E6FA]/30 to-[#E8D5F5]/40 pointer-events-none" />

        {/* 3. Subtle Blurred Blob for extra pattern depth */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-80 h-80 bg-[#D4B8E8]/30 rounded-full blur-3xl z-[2] pointer-events-none" />
        
        {/* 4. Main Content */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Left Content */}
          <div className="text-left space-y-4 z-10">
            <h2 className="text-2xl md:text-3xl lg:text-3xl font-bold text-[#1A1A1A] leading-tight">
              Get Instant Offers To Sell Your Car
            </h2>
            
            <p className="text-gray-600 text-sm md:text-base max-w-lg">
              Get offers in minutes. Choose to sell 100% online or to a local dealer.
            </p>

            <Link
              href="/SellMyCar"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white rounded-full px-6 py-2.5 text-sm md:text-base font-medium hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              Get Your Offer
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Right Content - Car Image */}
          <div className="relative flex justify-end">
            <Image
              src="/Home/Group 65.png"
              alt="Black Mercedes Car"
              width={300}
              height={180}
              className="w-[250px] md:w-[320px] lg:w-[380px] h-auto object-contain drop-shadow-2xl"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}