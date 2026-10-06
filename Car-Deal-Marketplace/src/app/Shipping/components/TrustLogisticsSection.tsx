import React from 'react';
import { FaCheckCircle } from "react-icons/fa";

const TrustLogisticsSection = () => {
  const features = [
    "Quick response times with seamless, stress-free negotiations",
    "Guaranteed driver reliability with accurate, real-time updates",
    "Efficient claims processing with a proactive risk management system",
    "Well-defined coverage for peace of mind",
    "In-depth knowledge of carrier equipment to ensure top-tier service",
    "Thorough vetting of carriers, including USDOT verification and fraud history checks"
  ];

  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-5 lg:gap-10">
        
        {/* Left Column: Image */}
        <div className="w-full lg:w-1/2">
          <div className="">
            <img 
              src="/image (19).png" // Replace with your actual image path
              alt="Blue pickup truck on open road" 
              className="w-full h-auto object-cover"
            />
          </div>
        </div>

        {/* Right Column: Content */}
<div className="w-full lg:w-1/2">
  {/* Heading with L-shaped accent */}
  <div className="relative inline-block mb-6">
    {/* Left accent line */}
    <div className="absolute top-4  w-1.5 h-16 bg-[#8A49A1] rounded-full"></div>
    
    <h2 className="text-2xl md:text-3xl font-bold text-[#1A1A1A] leading-tight pl-4 pt-2">
      Trust <span className="text-[#8A49A1]">Car Deal Marketplace</span> to Connect You with Reliable Logistics.
    </h2>
  </div>

  <p className="text-gray-600 text-base md:text-lg mb-8 leading-relaxed">
    Our marketplace connects dealerships with trusted third-party transport providers, helping ensure fast responses and professional communication. All vehicle transportation services are handled by independent shipping partners, and Car Deal Marketplace does not operate or take responsibility for shipping services.
  </p>

  <ul className="space-y-4">
  {features.map((feature, index) => (
    <li key={index} className="flex items-start gap-3">
      {/* Purple Check Circle Icon */}
      <FaCheckCircle className="text-[#8A49A1] text-xl mt-1 flex-shrink-0" />
      
      <span className="text-gray-600 text-base md:text-[15px] leading-relaxed">
        {feature}
      </span>
    </li>
  ))}
</ul>
</div>

      </div>
    </section>
  );
};

export default TrustLogisticsSection;