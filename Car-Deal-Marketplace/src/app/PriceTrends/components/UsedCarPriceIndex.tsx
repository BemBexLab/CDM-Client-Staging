"use client"

import { useState } from "react"
import Link from "next/link"
import { Calendar } from "lucide-react"
import Button from "../../../components/Button"

export default function UsedCarPriceIndex() {
  const [startDate, setStartDate] = useState("04/28/2025")
  const [endDate, setEndDate] = useState("04/30/2025")

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Heading */}
      <div className="text-center mb-8">
        <h1 className="self-stretch text-[#282828] text-center font-geist-mono font-bold text-[26px] md:text-[42px] capitalize mb-5">
          Used Car Price Index
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </h1>

        <p className="text-gray-600 mx-auto">
          Want to track used car prices over time? Select a date range and car type to see your favorite vehicles&apos;
          pricing ups and downs.
        </p>
      </div>

      {/* Main content */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">Top Makes</h2>

        <div className="max-w-2xl mx-auto">
          {/* Date range selectors */}
          <div className="flex flex-col md:flex-row justify-center gap-4 mb-6">
            <div className="w-full md:w-1/2">
              <label className="block text-sm text-gray-600 mb-2">Start date (optional)</label>
              <div className="relative">
                <input
                  type="text"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full py-3 px-4 bg-[#EBEBEB] rounded-full text-gray-800 focus:outline-none"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Calendar className="h-5 w-5 text-[#7800B0]" />
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2">
              <label className="block text-sm text-gray-600 mb-2">End date (optional)</label>
              <div className="relative">
                <input
                  type="text"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full py-3 px-4 bg-[#EBEBEB] rounded-full text-gray-800 focus:outline-none"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Calendar className="h-5 w-5 text-[#7800B0]" />
                </div>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <Button className="bg-[#7800B0] text-white py-2 px-8 rounded-full transition-colors">
              Update chart
            </Button>
            <button className="bg-white hover:bg-[#7800B0] text-[#7800B0] py-2 px-8 rounded-full border hover:text-white border-[#7800B0] transition-colors">
              Export
            </button>
          </div>

          {/* Disclaimer */}
          <p className="text-sm text-[#626262] text-center max-w-xl mx-auto">
            By clicking &quot;Export&quot; you agree to use the content for your own personal and non-commercial use in accordance
            with the restrictions and guidelines set forth in our{" "}
            <Link href="#" className="text-[#7800B0] hover:underline">
              Terms of Use
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
