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
              Why Dealerships Rely On Our Vetted Shipping Partners
            </h2>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                We work with experienced, third‑party carriers who specialize in vehicle transport. These partners
                provide pickup, secure transit options, and delivery — backed by their own insurance and operational
                procedures.
              </p>
              <p>
                Cardio Marketplace facilitates connections to these carriers and helps coordinate service, but we do not
                perform shipping or take custody of vehicles. Shipping services are provided directly by third‑party
                carriers; Cardio Marketplace is not the shipping provider.
              </p>
              <p>
                Any operational matters, insurance claims, or carrier liabilities are the responsibility of the shipping
                company. Cardio Marketplace is not responsible or liable for any loss, damage, delay, or claims arising
                from third‑party shipping services.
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
            <h3 className="text-xl font-bold text-gray-800 mb-4">Vetted Carrier Network</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              We partner with carriers who meet strict vetting standards so dealerships can rely on experienced teams for safe transport.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-gray-50  p-2 md:p-4 py-2 md:py-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Flexible Service Options</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Partner carriers offer enclosed transport, expedited moves, and tailored logistics to match each vehicle's needs.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-gray-50  p-2 md:p-4 py-2 md:py-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Clear Accountability</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Carrier responsibilities, insurance coverage, and claims procedures are managed by the shipping company.
              Cardio Marketplace does not assume carrier liability and is not responsible or liable for any loss, damage,
              delay, or claims arising from third‑party shipping services.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VehicleTransportSection;