"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

type FinanceOption = {
  label: string
  count: number
};

const OPTIONS: FinanceOption[] = [
  { label: "Online Financing", count: 32230 },
  { label: "Capital One", count: 26252 },
  { label: "Chase", count: 13472 },
  { label: "GLS", count: 13378 },
  { label: "Westlake", count: 17639 }
];

export default function VehiclesHistory2() {
  const [open, setOpen] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean[]>(Array(OPTIONS.length).fill(false));

  const handleToggle = (idx: number) => {
    setChecked(list => {
      const copy = [...list];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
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
        <div className="mt-4">
          {OPTIONS.map((option, i) => (
            <label
              key={option.label}
              className="flex items-center cursor-pointer gap-3 mb-2 select-none"
            >
              {/* Custom Checkbox */}
              <span className="relative flex items-center justify-center w-7 h-7">
                <input
                  type="checkbox"
                  checked={checked[i]}
                  onChange={() => handleToggle(i)}
                  className="peer appearance-none w-7 h-7 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#878787] focus:ring-0 transition-all"
                  aria-label={`Select ${option.label}`}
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
              {/* Label */}
              <span className="text-[16px] font-normal text-black">
                {option.label} <span className="text-[15px] text-gray-600 font-normal">({option.count.toLocaleString()})</span>
              </span>
            </label>
          ))}

          {/* Learn more link */}
          <div className="mt-4 ml-0.5">
            <a
              href="#"
              className="text-[#7800B0] font-semibold text-[16px] leading-tight hover:underline"
              style={{ wordBreak: 'break-word', whiteSpace: 'pre-line' }}
            >
              Learn more about online{"\n"}Financing
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
