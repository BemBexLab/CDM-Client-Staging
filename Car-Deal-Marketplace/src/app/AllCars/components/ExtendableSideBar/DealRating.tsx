"use client";

import { useMemo, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

type DealOption = {
  img: string;        // Image file name (relative to /public/icons)
  label: string;
  count: number;
  colorClass: string; // (unused visually, kept for data completeness)
};

const DEALS: DealOption[] = [
  { img: "/icons/Great Deal.svg",    label: "Great Deal",   count: 6555,  colorClass: "text-green-600" },
  { img: "/icons/Good Deal.svg",     label: "Good Deal",    count: 10626, colorClass: "text-lime-500" },
  { img: "/icons/Fair Deal.svg",     label: "Fair Deal",    count: 13066, colorClass: "text-yellow-400" },
  { img: "/icons/High Priced.svg",   label: "High Priced",  count: 5119,  colorClass: "text-orange-400" },
  { img: "/icons/Overpriced.svg",    label: "Overpriced",   count: 2299,  colorClass: "text-red-500" },
  { img: "/icons/Uncertain.svg",     label: "Uncertain",    count: 747,   colorClass: "text-gray-500" },
  { img: "/icons/No Rating.svg",     label: "No Rating",    count: 4339,  colorClass: "text-gray-400" },
];

type Props = {
  /** Selected deal labels, e.g. ["Great Deal","Good Deal"] */
  value: string[];
  /** Parent setter */
  onChange: (labels: string[]) => void;
};

export default function DealRatings({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  // derive which labels are checked from parent value
  const selected = useMemo(() => new Set(value ?? []), [value]);

  const handleToggle = (idx: number) => {
    const label = DEALS[idx].label;
    const next = new Set(selected);
    if (next.has(label)) next.delete(label);
    else next.add(label);
    onChange(Array.from(next));
  };

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black text-lg">Deal Rating</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-2">
          {DEALS.map((option, i) => (
            <label
              key={option.label}
              className="flex items-center cursor-pointer gap-3 mb-2 group select-none pl-0.5"
            >
              {/* Custom Checkbox */}
              <span className="relative flex items-center justify-center w-7 h-7">
                <input
                  type="checkbox"
                  checked={selected.has(option.label)}
                  onChange={() => handleToggle(i)}
                  className="peer appearance-none w-7 h-7 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#7800B0] focus:ring-0 transition-all"
                  aria-label={`Select ${option.label}`}
                />
                {/* Checkmark */}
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

              {/* Deal Image */}
              <img
                src={option.img}
                alt={option.label}
                className="w-6 h-6"
                draggable={false}
              />

              {/* Label */}
              <span className="text-[16px] font-normal text-black">
                {option.label}
                <span className="text-[15px] text-gray-600 font-normal">
                  {" "}({option.count.toLocaleString()})
                </span>
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
