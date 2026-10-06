import React from 'react';
import { FaCheck, FaClipboardCheck, FaShieldAlt } from 'react-icons/fa';
import { TbAlertTriangleFilled } from "react-icons/tb";
import { IoDocumentText } from "react-icons/io5";

const HiddenCostsSection = () => {
  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-12 items-start bg-[#f2f1fe] rounded-2xl p-4 md:p-8 lg:p-16">

        {/* Left Column: Heading and Description */}
        <div className="lg:w-1/2 pr-4">
          <div className="relative inline-block mb-8">
            
            {/* Left accent line */}
            <div className="absolute top-4 w-1.5 h-16 bg-[#7800B0] rounded-full"></div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight pl-4 pt-2">
              Transparent Shipping with<br />Trusted Third-Party Partners
            </h2>
          </div>
          
          <p className="text-gray-600 leading-relaxed text-base md:text-lg">
            Managing vehicle transport independently can introduce unexpected administrative work, operational delays, and exposure to fraudulent or under-insured carriers. Our marketplace connects dealerships with vetted, professional shipping companies to help reduce these risks and streamline logistics. All transportation services are provided by independent third-party carriers, and Cardio Marketplace does not operate or assume responsibility for shipping services.
          </p>
        </div>

        {/* Right Column: Information Cards */}
        <div className="lg:w-1/2 flex flex-col md:flex-row gap-6">

          {/* Card 1: Administrative Burdens */}
          <div className="flex-1 border border-purple-100 shadow-[0_10px_30px_-10px_rgba(120,0,176,0.15)] p-6 rounded-2xl">
            {/* Top Icon */}
            <div className="w-12 h-12  rounded-xl flex items-center justify-center">
              <IoDocumentText className="w-8 h-8 text-[#7800B0]" />
            </div>
            
            <h3 className="text-lg font-bold text-gray-900 mb-3">
              Administrative Burdens:
            </h3>

            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Posting Orders: Managing transportation job listings and carrier availability.</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Taking Carrier Calls: Handling calls from carriers regarding load details.</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Negotiating Carrier Pay: Finalizing pay rates with carriers.</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Driver Cancellations & Delays: Managing cancellations and delays, and resolving issues.</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Industry Knowledge Risks */}
          <div className="flex-1  border border-purple-100 shadow-[0_10px_30px_-10px_rgba(120,0,176,0.15)] p-6 rounded-2xl">
            {/* Top Icon */}
            <div className="w-12 h-12 rounded-xl flex items-center justify-center ">
              <TbAlertTriangleFilled className="w-8 h-8 text-[#7800B0]" />
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-3">
              Risks of Not Having Industry Knowledge:
            </h3>

            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Confirming Carrier has Proper and Current Insurance Standards</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Confirming Carrier has the Proper Equipment</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Confirming Carrier Reputation, Performance Scores, and USDOT Compliance</span>
              </li>
              <li className="flex items-start gap-3">
                <FaCheck className="w-4 h-4 text-[#7800B0] mt-1 flex-shrink-0" />
                <span>Being able to Identify Fraudulent Carriers, Scammers and Double Brokers</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HiddenCostsSection;