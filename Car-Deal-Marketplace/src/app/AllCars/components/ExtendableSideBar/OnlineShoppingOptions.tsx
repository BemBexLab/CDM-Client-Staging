"use client"

import { useState } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"

export default function OnlineShoppingOptions() {
  const [open, setOpen] = useState(false)
  const [checked, setChecked] = useState(false)

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black text-lg">Online shopping options</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-4 px-1">
          {/* Custom Checkbox Row */}
          <label className="flex items-center gap-3 cursor-pointer select-none mb-1">
            {/* Custom Checkbox */}
            <span className="relative flex items-center">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => setChecked(c => !c)}
                className="peer appearance-none w-6 h-6 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#A020F0] focus:ring-0 transition-all"
              />
              {/* Custom checkmark */}
              <svg
                className="pointer-events-none absolute left-1 top-1 w-4 h-4 text-[#A020F0] opacity-0 peer-checked:opacity-100"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="4,10 8,15 16,6" />
              </svg>
            </span>
            <span className="text-black font-medium text-base">Online shopping options</span>
          </label>
          <div className="text-black/70 text-[15px] leading-tight ml-9">
            Show listings with financing, trade-in valuation<br />
            &amp; dealership appointments available
          </div>
        </div>
      )}
    </div>
  )
}
