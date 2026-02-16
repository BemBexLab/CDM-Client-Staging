// components/OurStorySection.tsx
"use client";

import React from "react";
import Image from "next/image";

const OurStorySection: React.FC = () => {
    return (
        <section className="py-16 px-4 md:px-8 lg:px-16 bg-white">
            <div className="max-w-7xl mx-auto">
                {/* Section Title */}
                <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 text-black">Our Story</h2>

                {/* First Paragraph */}
                <p className="text-gray-700 text-center mb-8 leading-relaxed">
                    What began as a single neighborhood garage has grown into a nationwide marketplace driven by a clear purpose: to make buying and selling cars simple, transparent and human. Our founders came from automotive retail and consumer technology backgrounds, and they built this platform after witnessing too many buyers lose time and confidence to unclear pricing, incomplete vehicle histories and fragmented listings. We set out to combine the care of a local dealer with the speed and reach of modern technology — surfacing verified listings, standardizing inspection information and giving buyers the context they need to choose wisely.
                </p>

                {/* Second Paragraph */}
                <p className="text-gray-700 text-center mb-8 leading-relaxed">
                    Our approach is practical and data-driven. Every vehicle on our site is backed by consistent data, clear photos and inspection notes where available; our dealer partners follow straightforward listing standards so shoppers can compare options without surprises. We also integrate finance tools and trade-in estimates directly into the workflow so customers can see the full cost and financing options up front. That reduces friction and shortens the path from discovery to confident purchase.
                </p>

                {/* Third Paragraph */}
                <p className="text-gray-700 text-center mb-12 leading-relaxed">
                    We put transparency, trust and service at the center of everything we do. Our customer support team is available to help with questions at every step, and we work closely with dealers to ensure fair returns and clear post-sale policies. Beyond transactions, we're committed to making the marketplace better for communities — investing in dealer relationships, improving vehicle inspection processes and building tools that help sellers present accurate listings. Today we proudly serve thousands of buyers and dealers, and we continue iterating based on real feedback so every journey on the road starts with confidence.
                </p>

                {/* Image Section (replaced video with a static image using Next.js Image) */}
                <div className="relative w-full max-w-4xl mx-auto rounded-lg overflow-hidden shadow-lg">
                    <Image
                        src="/aboutus/1768591163.webp"
                        alt="Auto repair garage with mechanics working on a classic car"
                        width={1200}
                        height={675}
                        className="w-full h-auto object-cover"
                        priority
                    />
                </div>
            </div>
        </section>
    );
};

export default OurStorySection;