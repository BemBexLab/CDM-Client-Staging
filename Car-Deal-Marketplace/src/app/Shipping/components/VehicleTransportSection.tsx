import React from 'react';
import { FaTruck } from "react-icons/fa";
import { IoSettingsSharp } from "react-icons/io5";
import { FaShieldAlt } from "react-icons/fa";


const VehicleTransportSection = () => {
  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Top Content: Text and Image */}
        <div className="flex flex-col lg:flex-row gap-12 items-center mb-16">
          {/* Left Column: Text */}
          <div className="lg:w-1/2">
            <div className="relative inline-block">
  {/* Top accent line */}
  <div className="absolute -top-2 left-0 w-14 h-1 bg-[#7800B0]"></div>
  
  {/* Left accent line */}
  <div className="absolute top-0 -left-2 w-1 h-14 bg-[#7800B0]"></div>

  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-6 pl-4 pt-2">
    Why Dealerships Rely On Our Vetted Shipping Partners
  </h2>
</div>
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
            <div className="">
              <img
                src="/shippingpagetrustsection.webp"
                alt="Luxury vehicle transport"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bottom Content: Feature Cards */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
  {/* Card 1 */}
  <div className="bg-white border border-gray-100 p-6 md:p-8 rounded-2xl shadow-[0_10px_30px_-10px_rgba(120,0,176,0.15)] hover:shadow-[0_15px_40px_-10px_rgba(120,0,176,0.25)] transition-shadow">
    <div className="w-12 h-12 bg-[#7800B0] rounded-xl flex items-center justify-center mb-4">
      <FaTruck className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">Vetted Carrier Network</h3>
    <p className="text-gray-600 text-sm leading-relaxed">
      We partner with carriers who meet strict vetting standards so dealerships can rely on experienced teams for safe transport.
    </p>
  </div>

  {/* Card 2 */}
  <div className="bg-white border border-gray-100 p-6 md:p-8 rounded-2xl shadow-[0_10px_30px_-10px_rgba(120,0,176,0.15)] hover:shadow-[0_15px_40px_-10px_rgba(120,0,176,0.25)] transition-shadow">
    <div className="w-12 h-12 bg-[#7800B0] rounded-xl flex items-center justify-center mb-4">
      <IoSettingsSharp className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">Flexible Service Options</h3>
    <p className="text-gray-600 text-sm leading-relaxed">
      Partner carriers offer enclosed transport, expedited moves, and tailored logistics to match each vehicle's needs.
    </p>
  </div>

  {/* Card 3 */}
  <div className="bg-white border border-gray-100 p-6 md:p-8 rounded-2xl shadow-[0_10px_30px_-10px_rgba(120,0,176,0.15)] hover:shadow-[0_15px_40px_-10px_rgba(120,0,176,0.25)] transition-shadow">
    <div className="w-12 h-12 bg-[#7800B0] rounded-xl flex items-center justify-center mb-4">
      <FaShieldAlt className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">Clear Accountability</h3>
    <p className="text-gray-600 text-sm leading-relaxed">
      Carrier responsibilities, insurance coverage, and claims procedures are managed by the shipping company. Cardio Marketplace does not assume carrier liability and is not responsible or liable for any loss, damage, delay, or claims arising from third-party shipping services.
    </p>
  </div>
</div>
      </div>
    </section>
  );
};

export default VehicleTransportSection;