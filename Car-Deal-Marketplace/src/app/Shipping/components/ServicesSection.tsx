"use client";
import React from 'react';
import { useRouter } from 'next/navigation';

const ServicesSection = () => {
  const router = useRouter();
  // Define the service items for easy maintenance
  const services = ['Ship'];

  return (
    <section className="w-full max-w-7xl mx-auto p-6 font-sans">
      {/* Section Header */}
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Services
      </h2>

      {/* Buttons Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {services.map((service) => (
          <button
            key={service}
            onClick={() => router.push('/Shipping')}
            className="bg-[#7800B0] hover:bg-[#5a0080] text-white py-3 px-6 rounded-md font-medium transition-colors duration-200 text-center"
          >
            {service}
          </button>
        ))}
      </div>
    </section>
  );
};

export default ServicesSection;