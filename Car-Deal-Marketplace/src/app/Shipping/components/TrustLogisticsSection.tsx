import React from 'react';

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
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        
        {/* Left Column: Image */}
        <div className="w-full lg:w-1/2">
          <div className="rounded-3xl overflow-hidden shadow-lg">
            <img 
              src="/Rectangle 60.png" // Replace with your actual image path
              alt="Blue pickup truck on open road" 
              className="w-full h-auto object-cover"
            />
          </div>
        </div>

        {/* Right Column: Content */}
        <div className="w-full lg:w-1/2">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] leading-tight mb-2">
  Trust <span className="text-[#8A49A1]">Car Deal Marketplace</span> to Connect You with Reliable Logistics.
</h2>

<p className="text-gray-600 text-lg mb-2 leading-relaxed">
  Our marketplace connects dealerships with trusted third-party transport providers, helping ensure
  fast responses and professional communication. All vehicle transportation services are handled by
  independent shipping partners, and Car Deal Marketplace does not operate or take responsibility for
  shipping services.
</p>

          <ul className="space-y-4">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start gap-3">
                {/* Custom Purple Checkmark Icon */}
                <div className="mt-1 flex-shrink-0">
                  <svg 
                    width="18" 
                    height="14" 
                    viewBox="0 0 18 14" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path 
                      d="M2 7L6.5 11.5L16 2" 
                      stroke="#8A49A1" 
                      strokeWidth="3" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-gray-600 text-base md:text-md">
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