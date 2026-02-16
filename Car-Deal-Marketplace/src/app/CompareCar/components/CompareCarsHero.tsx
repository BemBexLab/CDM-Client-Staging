"use client";

import { ChevronDown } from "lucide-react";
import Button from "../../../components/Button";
import Link from "next/link";

export default function CompareCars() {
  return (
    <section className="w-full bg-[#EFE3F5]  px-4 sm:px-8 lg:px-24 border-b-[30px] border-[#7800B0] lg:mb-40">
      <div className="max-w-7xl  flex flex-col xl:flex-row items-center xl:items-start gap-12">
        {/* Left Content */}
        <div className="justify-center flex mt-10">
          <div className="flex-1 lg:mt-[40px] items-start flex flex-col">
            <h1 className="text-4xl sm:text-5xl font-bold text-[#282828] mb-4 text-start">
              Compare Cars
            </h1>
            <p className="text-[#626262] text-base sm:text-lg max-w-md text-start">
              Choose the cars you’d like to compare side-by-side or browse some
              of our most popular car comparisons below
            </p>
          </div>
        </div>

        {/* Right Card */}
        <div className="bg-white rounded-t-3xl p-6 sm:p-8 shadow-md w-full max-w-3xl flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {/* Car 01 */}
            <div>
              <h2 className="text-[#7800B0] font-semibold text-lg mb-2">
                Car 01
              </h2>
              <div className="space-y-4">
                <div className="space-y-4">
                  {/* Dropdown 1 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-black py-3 px-4 rounded-full focus:outline-none appearance-none">
                      <option>Choose a make</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
                  </div>

                  {/* Dropdown 2 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-[#626262] py-3 px-4 rounded-full focus:outline-none appearance-none">
                      <option>Choose a modal</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
                  </div>

                  {/* Dropdown 3 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-[#626262] py-3 px-4 rounded-full focus:outline-none appearance-none">
                      <option>Choose a year</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl pointer-events-none text-gray-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Car 02 */}
            <div>
              <h2 className="text-[#7800B0] font-semibold text-lg mb-2">
                Car 02
              </h2>
              <div className="space-y-4">
                <div className="space-y-4">
                  {/* Dropdown 1 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-black py-3 px-4 rounded-full appearance-none focus:outline-none">
                      <option>Choose a make</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-gray-500 pointer-events-none" />
                  </div>

                  {/* Dropdown 2 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-[#626262] py-3 px-4 rounded-full appearance-none focus:outline-none">
                      <option>Choose a modal</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-gray-500 pointer-events-none" />
                  </div>

                  {/* Dropdown 3 */}
                  <div className="relative">
                    <select className="w-full bg-[#F1F1F1] text-[#626262] py-3 px-4 rounded-full appearance-none focus:outline-none">
                      <option>Choose a year</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Button */}
          <div className="mt-8">
          <Link href="/CompareCarDetail">
            <Button className="w-full bg-[#7800B0] text-white text-base sm:text-lg py-3 rounded-full font-semibold">
              Start Comparison
            </Button>
          </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
