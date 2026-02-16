"use client"

import { useState } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"

type MakeOption = {
  label: string
  count: number
}

const TRANSMISSIONS: MakeOption[] = [
  { label: "Manufacturer Certified", count: 8360 },
  { label: "Third-Party Certified", count: 143 },
  { label: "Used", count: 42751 },

]

export default function NewUsedCpo() {
  const [open, setOpen] = useState<boolean>(false)
  const [checked, setChecked] = useState<boolean[]>(Array(TRANSMISSIONS.length).fill(false))

  const handleToggle = (idx: number) => {
    setChecked(list => {
      const copy = [...list]
      copy[idx] = !copy[idx]
      return copy
    })
  }

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black text-lg">New/Used/Cpo</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-2">
          {TRANSMISSIONS.map((option, i) => (
            <label
              key={option.label}
              className="flex items-center cursor-pointer gap-3 mb-1.5 group select-none pl-0.5"
            >
              {/* Custom Checkbox */}
              <span className="relative flex items-center justify-center w-6 h-6">
                <input
                  type="checkbox"
                  checked={checked[i]}
                  onChange={() => handleToggle(i)}
                  className="peer appearance-none w-6 h-6 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#7800B0] focus:ring-0 transition-all"
                  aria-label={`Select ${option.label}`}
                />
                {/* Checkmark */}
                <svg
                  className="pointer-events-none absolute left-1 top-1 w-4 h-4 text-[#7800B0] opacity-0 peer-checked:opacity-100"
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
              {/* Label */}
              <span className="text-[16px] font-normal text-black">
                {option.label} <span className="text-[15px] text-gray-600 font-normal">({option.count.toLocaleString()})</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
