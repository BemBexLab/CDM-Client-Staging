"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const OWNER_OPTIONS = [
  { label: "Single Owner", count: 24184 }
];
const HIDE_OPTIONS = [
  { label: "Accidents Reported", count: 8812 },
  { label: "Frame Damage", count: 649 },
  { label: "Theft History Reported", count: 211 },
  { label: "Fleet (e.g. rental or corporate)", count: 3618 },
  { label: "Lemon History Reported", count: 257 },
  { label: "Salvage History Reported", count: 136 },
];

export default function VehicleHistoryOption() {
  const [open, setOpen] = useState(false);
  // [ownerOption, ...hideOptions]
  const [checked, setChecked] = useState<boolean[]>(Array(1 + HIDE_OPTIONS.length).fill(false));

  const handleToggle = (idx: number) => {
    setChecked(prev => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black text-lg">Vehicle history</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-4 px-1">
          {/* Single Owner */}
          <label className="flex items-center gap-3 cursor-pointer select-none mb-2">
            <span className="relative flex items-center">
              <input
                type="checkbox"
                checked={checked[0]}
                onChange={() => handleToggle(0)}
                className="peer appearance-none w-7 h-7 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#878787] focus:ring-0 transition-all"
                aria-label="Single Owner"
              />
              {/* Custom checkmark */}
              <svg
                className="pointer-events-none absolute left-1.5 top-1.5 w-4 h-4 text-[#7800B0] opacity-0 peer-checked:opacity-100"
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
            <span className="text-black text-base font-normal">
              Single Owner <span className="text-gray-600">({OWNER_OPTIONS[0].count.toLocaleString()})</span>
            </span>
          </label>

          {/* Subheading */}
          <div className="mt-3 mb-2 ml-[3px] text-black text-[15px] leading-tight font-normal">
            Hide vehicles with:
          </div>

          {/* Hide vehicle checkboxes */}
          {HIDE_OPTIONS.map((opt, idx) => (
            <label
              key={opt.label}
              className="flex items-center gap-3 cursor-pointer select-none mb-2"
            >
              <span className="relative flex items-center">
                <input
                  type="checkbox"
                  checked={checked[idx + 1]}
                  onChange={() => handleToggle(idx + 1)}
                  className="peer appearance-none w-7 h-7 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#878787] focus:ring-0 transition-all"
                  aria-label={opt.label}
                />
                {/* Custom checkmark */}
                <svg
                  className="pointer-events-none absolute left-1.5 top-1.5 w-4 h-4 text-[#7800B0] opacity-0 peer-checked:opacity-100"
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
              <span className="text-black text-base font-normal">
                {opt.label} <span className="text-gray-600">({opt.count.toLocaleString()})</span>
              </span>
            </label>
          ))}

          {/* Disclaimer */}
          <div className="text-black text-[13px] mt-4 leading-tight font-normal">
            Vehicle history data provided by Experian AutoCheck. This data, and any reliance on it, is subject to the AutoCheck Terms and Conditions and the Car Deals Marketplace Terms of Use.
          </div>
        </div>
      )}
    </div>
  );
}
