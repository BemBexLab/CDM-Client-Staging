"use client"

import { useState } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"
import { FaMapMarkerAlt } from "react-icons/fa"

export default function LocationAndDelivery() {
  const [openSection, setOpenSection] = useState<string | null>(null)
  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }

  return (
  <>
    {/* Location & delivery */}
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => toggleSection("location")}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black">Location & delivery</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${
            openSection === "location" ? "rotate-180" : ""
          }`}
        />
      </button>
      {openSection === "location" && (
        <div className="mt-4 bg-white p-4 rounded-lg border border-gray-300 space-y-4">
          <div className="flex items-center gap-2 text-black font-normal">
            My location:{" "}
            <span className="underline cursor-pointer flex text-[#7800B0]">
              <FaMapMarkerAlt className="h-5 w-5 text-[#7800B0]" />
              Secaucus, NJ
            </span>
          </div>
          <div>
            <label className="block text-black font-medium mb-1">
              Search radius
            </label>
            <select className="w-full text-black p-3 rounded-3xl border bg-[#EBEBEB]">
              <option>50 miles</option>
              <option>25 miles</option>
              <option>100 miles</option>
            </select>
          </div>
          <div className="border border-gray-300 rounded-lg p-4">
            <p className="font-medium mb-2 text-black">Include delivery?</p>
            <label className="flex items-center gap-2 mb-2 cursor-pointer text-black">
              <input
                type="radio"
                name="delivery"
                value="yes"
                className="w-5 h-5 accent-[#7800B0] focus:ring-2 focus:ring-[#7800B0]"
                defaultChecked
              />
              Yes
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-black">
              <input
                type="radio"
                name="delivery"
                value="no"
                className="w-5 h-5 accent-[#7800B0] focus:ring-2 focus:ring-[#7800B0]"
              />
              No
            </label>
          </div>
        </div>
      )}
    </div>
  </>
)
}