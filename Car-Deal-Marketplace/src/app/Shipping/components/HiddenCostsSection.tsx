import React from 'react';

const HiddenCostsSection = () => {
  return (
    <section className="bg-white py-16 px-6 md:px-12 lg:px-24 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Column: Heading and Description */}
        <div className="lg:w-1/2 pr-4">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-8">
            Avoid Hidden Costs with Vetted Shipping Partners
          </h2>
          <p className="text-gray-600 leading-relaxed text-lg">
            Managing vehicle transport in-house can introduce unexpected administrative work, operational
            delays, and exposure to fraudulent or under‑insured carriers. We partner with vetted, professional
            shippers so dealerships can reduce those risks and focus on core operations. Shipping is handled
            by our third‑party partners — Cardio Marketplace is not the shipping provider.
          </p>
        </div>

        {/* Right Column: Information Cards */}
        <div className="lg:w-1/2 flex flex-col md:flex-row gap-6">
          
          {/* Card 1: Administrative Burdens */}
          <div className="flex-1 bg-[#F5F5F5] p-6 rounded-2xl min-h-[100px]">
              <h3 className="text-lg font-bold text-gray-900 mb-6">
              Administrative Burdens:
            </h3>
            <ul className="space-y-4 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Posting Orders: Managing transportation job listings and carrier availability.
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Taking Carrier Calls: Handling calls from carriers regarding load details.
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Negotiating Carrier Pay: Finalizing pay rates with carriers.
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Driver Cancellations & Delays: Managing cancellations and delays, and resolving issues.
              </li>
            </ul>
          </div>

          {/* Card 2: Industry Knowledge Risks */}
          <div className="flex-1 bg-[#F5F5F5] p-8 rounded-2xl min-h-[100px]">
              <h3 className="text-lg font-bold text-gray-900 mb-6">
              Risks of Not Having Industry Knowledge:
            </h3>
            <ul className="space-y-4 text-gray-600 text-sm leading-snug">
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Confirming Carrier has Proper and Current Insurance Standards
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Confirming Carrier has the Proper Equipment
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Confirming Carrier Reputation, Performance Scores, and USDOT Compliance
              </li>
              <li className="flex items-start">
                <span className="mr-2 text-gray-400">•</span>
                Being able to Identify Fraudulent Carriers, Scammers and Double Brokers
              </li>
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
};

export default HiddenCostsSection;