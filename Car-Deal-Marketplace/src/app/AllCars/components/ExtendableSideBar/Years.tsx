"use client";

import { useState, useEffect } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const YEARS = Array.from({ length: 2026 - 1966 + 1 }, (_, i) => 1966 + i);

type Props = {
  minYear: number | null;               // null = no lower bound
  maxYear: number | null;               // null = no upper bound
  onChange: (range: { min: number | null; max: number | null }) => void;
  onApply?: () => void;
};

export default function YearsFilter({ minYear, maxYear, onChange, onApply }: Props) {
  const [open, setOpen] = useState(false);
  // Local selections are applied only when the user clicks Apply
  const [localMin, setLocalMin] = useState<number | null>(minYear ?? null);
  const [localMax, setLocalMax] = useState<number | null>(maxYear ?? null);

  // Keep local state in sync when parent props change
  useEffect(() => {
    setLocalMin(minYear ?? null);
    setLocalMax(maxYear ?? null);
  }, [minYear, maxYear]);

  function applyFilter() {
    onChange({ min: localMin, max: localMax });
    onApply?.();
  }

  function clearFilter() {
    setLocalMin(null);
    setLocalMax(null);
    onChange({ min: null, max: null });
  }

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black">Years</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-gray-800 transition-transform duration-200 ${open ? "rotate-180" : ""
            }`}
        />
      </button>
      {open && (
        <div className="mt-4 px-1">
          {/* Labels */}
          <div className="flex items-center mb-1 text-xs font-normal text-black">
            <span className="mr-16">Min</span>
            <span className="ml-10">Max</span>
          </div>
          {/* Dropdowns */}
          <div className="flex items-center gap-3">
            {/* Min Year */}
            <div className="relative">
              <select
                value={localMin ?? ""}
                onChange={(e) => setLocalMin(e.target.value ? Number(e.target.value) : null)}
                className="appearance-none bg-gray-100 text-black text-sm font-medium rounded-full px-7 py-3 pr-8 shadow-inner outline-none cursor-pointer border-none"
                style={{ width: "92px" }}
              >
                <option value="">Any</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 text-gray-800 -translate-y-1/2" />
            </div>
            <span className="mx-1 text-base text-black">to</span>
            {/* Max Year */}
            <div className="relative">
              <select
                value={localMax ?? ""}
                onChange={(e) => setLocalMax(e.target.value ? Number(e.target.value) : null)}
                className="appearance-none bg-gray-100 text-black text-sm font-medium rounded-full px-7 py-3 pr-8 shadow-inner outline-none cursor-pointer border-none"
                style={{ width: "92px" }}
              >
                <option value="">Any</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 text-gray-800 -translate-y-1/2" />
            </div>
          </div>
          {/* Apply / Clear buttons */}
          <div className="mt-4 flex gap-3 px-1">
            <button
              type="button"
              onClick={clearFilter}
              className="flex-1 h-10 rounded-md border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={applyFilter}
              className="flex-1 h-10 rounded-md bg-[#7800B0] text-white text-sm hover:bg-transparent border border-[#7800B0] hover:text-[#7800B0] transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
