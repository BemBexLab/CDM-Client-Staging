"use client"

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { IoStar } from "react-icons/io5";

const reviews = [
  {
    id: 1,
    name: "John Doe",
    image: "/StartYourOnlinePurchase/Ellipse 3.png",
    rating: 5,
    content:
      "This is a testimonial from a happy customer! Excellent experience, would highly recommend."
  },
  {
    id: 2,
    name: "Jane Smith",
    image: "/StartYourOnlinePurchase/Ellipse 3.png",
    rating: 4,
    content:
      "Great service and support throughout the process. Very satisfied!"
  },
  {
    id: 3,
    name: "Michael Johnson",
    image: "/StartYourOnlinePurchase/Ellipse 3.png",
    rating: 5,
    content:
      "Seamless purchase, amazing team! I’ll be back again for sure."
  },
];

const CustomerTestimonials = () => {
  const [current, setCurrent] = useState(0);

  // Auto-advance every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

 

  const review = reviews[current];

  return (
    <div className="relative py-16 mt-20 overflow-hidden">
      {/* Left BG Image */}
      <div className="absolute bottom-0 left-0 z-0">
        <Image
          src="/StartYourOnlinePurchase/“ (1).png"
          alt="Left decoration"
          width={200}
          height={200}
        />
      </div>
      {/* Right BG Image */}
      <div className="absolute bottom-0 right-0 z-0">
        <Image
          src="/StartYourOnlinePurchase/“ (2).png"
          alt="Right decoration"
          width={200}
          height={200}
        />
      </div>

      {/* Content */}
      <div className="container mx-auto text-center relative z-10">
        <h2 className="font-geist-mono font-bold text-[26px] md:text-[42px] text-gray-900 mb-10">
          Customer Testimonials
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </h2>

        <div className="max-w-3xl mx-auto flex flex-col gap-8">
          {/* Only show one review */}
          <div className="bg-white p-6 rounded-lg min-h-[220px] relative text-left transition-all duration-500">
            <div className="flex justify-between md:items-center mb-4 ">
              <div className="flex-shrink-0 flex items-center gap-5">
                <Image
                  src={review.image}
                  alt={review.name}
                  width={70}
                  height={70}
                  className="rounded-full"
                />
                <p className="font-bold text-xl text-gray-900">{review.name}</p>
              </div>
              <div className="flex space-x-1 md:text-3xl">
                {Array.from({ length: review.rating }).map((_, i) => (
                  <IoStar key={i} className="text-[#7800B0]" />
                ))}
                {Array.from({ length: 5 - review.rating }).map((_, i) => (
                  <IoStar key={i + review.rating} className="text-gray-300" />
                ))}
              </div>
            </div>
            <p className="text-gray-700 italic mb-4 p-5 px-10 text-center text-lg md:text-2xl">
              &quot;{review.content}&quot;
            </p>
           
            {/* Dots for navigation */}
            <div className="flex justify-center mt-4 gap-2">
              {reviews.map((_, i) => (
                <span
                  key={i}
                  className={`inline-block w-3 h-3 rounded-full ${i === current ? 'bg-[#7800B0]' : 'bg-gray-300'}`}
                  style={{ transition: 'background 0.3s' }}
                ></span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerTestimonials;
