import React from 'react';

const VehicleTransportSection = () => {
  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Top Content: Text and Image */}
        <div className="flex flex-col lg:flex-row gap-12 items-center mb-16">
          {/* Left Column: Text */}
          <div className="lg:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-6">
              Why Dealerships Trust <span className="text-[#8A49A1]">Car Deal Marketplace</span> REGISTRY Logistics For Vehicle Transport
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                At Car Deal Marketplace REGISTRY Logistics, we understand that your vehicle is more than just transportation, 
                it's an investment, a passion, and a statement.
              </p>
              <p>
                Whether you're relocating, purchasing a luxury car, attending an auto show, or shipping a 
                vehicle to a collector, our premium auto transport service ensures a seamless and stress-free 
                experience.
              </p>
            </div>
          </div>

          {/* Right Column: Image */}
          <div className="lg:w-1/2">
            <div className="rounded-3xl overflow-hidden shadow-xl">
              <img 
                src="/Rectangle 59.png" 
                alt="Luxury vehicle transport" 
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bottom Content: Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-gray-50 p-2 md:p-4 py-2 md:py-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Unmatched Expertise</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              With decades of experience in the luxury automotive industry, CDM Logistics has a deep understanding of the unique requirements for transporting high-end vehicles.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-gray-50  p-2 md:p-4 py-2 md:py-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Comprehensive Services</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Our tailored transportation solutions encompass a wide range of services, including enclosed transport for added protection, expedited shipping for time-sensitive needs.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-gray-50  p-2 md:p-4 py-2 md:py-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Trusted Network</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              We collaborate only with vetted carriers who share our commitment to excellence, ensuring your vehicle remains in capable hands throughout its journey.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VehicleTransportSection;