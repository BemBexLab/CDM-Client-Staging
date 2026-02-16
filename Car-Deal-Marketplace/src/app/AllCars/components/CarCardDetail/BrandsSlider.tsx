'use client';

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';

export default function Brands() {
  const financingCompanies = [
    { src: "/AllCars/financingcompanies/Capital_One-Logo.wine 1.png", alt: "Capital One" },
    { src: "/AllCars/financingcompanies/Chase_Bank-Logo.wine 1.png", alt: "Chase" },
    { src: "/AllCars/financingcompanies/attachment_14385044 1.png", alt: "Global Lending" },
    { src: "/AllCars/financingcompanies/Westlake_Logo_Standard 1.png", alt: "Westlake Financial" },
    { src: "/AllCars/financingcompanies/Capital_One-Logo.wine 1.png", alt: "Capital One" },
    { src: "/AllCars/financingcompanies/Chase_Bank-Logo.wine 1.png", alt: "Chase" },
    { src: "/AllCars/financingcompanies/attachment_14385044 1.png", alt: "Global Lending" },
    { src: "/AllCars/financingcompanies/Westlake_Logo_Standard 1.png", alt: "Westlake Financial" },
  ];

  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const startPosRef = useRef(0);
  const offsetRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Wait a frame to ensure layout is complete
    const calculateAndAnimate = () => {
      const items = Array.from(track.children) as HTMLElement[];
      if (items.length === 0) return;

      // Width of ONE full set (first N items)
      const oneSetWidth = items
        .slice(0, financingCompanies.length)
        .reduce((sum, el) => sum + el.offsetWidth + 16, 0); // 16px = gap-4

      startPosRef.current = 0;
      offsetRef.current = 0;

      const animate = () => {
        offsetRef.current += 1; // move rightward in terms of offset (but we translate left)
        const translateX = -(offsetRef.current % oneSetWidth);
        track.style.transform = `translateX(${translateX}px)`;
        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);
    };

    // Small delay to ensure images are laid out (especially with Next.js Image)
    const timer = setTimeout(calculateAndAnimate, 100);

    return () => {
      clearTimeout(timer);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Render TWO copies for seamless loop
  const logos = [...financingCompanies, ...financingCompanies];

  return (
    <div className="max-w-[1300px] w-full md:items-center md:justify-between gap-3 mt-10 border-t pt-6">
      <div className="text-black font-semibold text-[15px] lg:text-[19px] items-center">
        Pre-qualify for financing with no impact to your credit score.
      </div>
      <div
        ref={trackRef}
        className="flex flex-nowrap items-center gap-4"
        style={{
          willChange: 'transform',
          width: 'max-content',
        }}
      >
        {logos.map((company, index) => (
          <Image
            key={index}
            src={company.src}
            alt={company.alt}
            width={150}
            height={36}
          />
        ))}
      </div>
    </div>
  );
}