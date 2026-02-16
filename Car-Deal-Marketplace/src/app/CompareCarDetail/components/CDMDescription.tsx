'use client'

import React from "react";
import Image from "next/image";

export default function CDMDescription() {
  return (
    <div className="max-w-[900px] mx-auto bg-[#EFE3F5] rounded-2xl p-8 text-center mt-12">
      <div className="flex justify-center mb-6">
        <Image
          src="/logo/cdn-logo.png"
          alt="Car Deal Marketplace Logo"
          height={58} // 12 * 4 (since 1rem = 4px in tailwind default)
          width={260} // adjust width proportionally or as needed
          priority={true}
        />
      </div>
      <h3 className="font-semibold text-lg mb-4 text-black">By: Car Deal Marketplace</h3>
      <p className="text-sm text-gray-900 max-w-[700px] mx-auto leading-relaxed">
        At Car deal Market Place, our team of experienced automotive writers remain at the heart of our content operation, conducting hands-on car tests and writing insightful guides that are backed by years of industry experience. To complement this, we are harnessing AI to make our content offering more diverse and more helpful to shoppers than ever. To achieve this, our AI systems are based exclusively on CarGurus content, ratings and data, so that what we produce is both unique to CarGurus, and uniquely helpful to car shoppers.
      </p>
    </div>
  );
}
