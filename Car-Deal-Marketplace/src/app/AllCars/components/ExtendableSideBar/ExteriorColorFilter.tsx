"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

type ColorOption = {
  /** Display label */
  name: string;
  /** Canonical key used for filtering (lowercase, no spaces) */
  key: string;
  /** Count to show next to label */
  count: number;
  /** Solid hex or gradient */
  color: string;
  /** If gradient */
  isRainbow?: boolean;
  /** Optional border override */
  border?: string;
};

export type ExteriorColorFilterProps = {
  /**
   * Controlled value: canonical color keys (e.g. ["black","blue","unknown"])
   * If omitted, the component manages its own state.
   */
  value?: string[];
  /** Notify parent when selected colors change (canonical keys). */
  onChange?: (colors: string[]) => void;
  /** Start collapsed or open (default: collapsed) */
  defaultOpen?: boolean;
};

const COLORS: ColorOption[] = [
  { name: "Black",  key: "black",  count: 10247, color: "#000000" },
  { name: "Blue",   key: "blue",   count: 3913,  color: "#00A9F4" },
  { name: "Brown",  key: "brown",  count: 319,   color: "#9C640C" },
  { name: "Gold",   key: "gold",   count: 77,    color: "#FFD600" },
  { name: "Gray",   key: "gray",   count: 7925,  color: "#CDD0D1" },
  { name: "Green",  key: "green",  count: 587,   color: "#09C002" },
  { name: "Orange", key: "orange", count: 124,   color: "#FF8500" },
  { name: "Pink",   key: "pink",   count: 2,     color: "#FE2AAF" },
  // If you really want to keep the typo in the UI, change name back to "Pur le"
  { name: "Purple", key: "purple", count: 29,    color: "#A020F0" },
  { name: "Red",    key: "red",    count: 2535,  color: "#F8413A" },
  { name: "Silver", key: "silver", count: 4115,  color: "#E2E7EB" },
  { name: "Teal",   key: "teal",   count: 32,    color: "#23A6B1" },
  { name: "White",  key: "white",  count: 9965,  color: "#FFFFFF", border: "#EEE" },
  { name: "Yellow", key: "yellow", count: 49,    color: "#FFE018" },
  {
    name: "Unknown",
    key: "unknown",
    count: 2756,
    color: "linear-gradient(90deg,#F80759,#FFD200,#25F7D0,#0012F5,#F80759)",
    isRainbow: true
  }
];

// Helper to normalize incoming keys just in case
function normalizeKey(k: string): string {
  return k.trim().toLowerCase().replace(/\s+/g, "");
}

export default function ExteriorColorFilter({
  value,
  onChange,
  defaultOpen = false
}: ExteriorColorFilterProps) {
  const [open, setOpen] = useState<boolean>(defaultOpen);

  // Internal state for uncontrolled mode
  const [internal, setInternal] = useState<string[]>([]);

  // Decide which array is the source of truth
  const selected = useMemo(
    () => (Array.isArray(value) ? value.map(normalizeKey) : internal),
    [value, internal]
  );

  // Keep internal in sync if parent switches from uncontrolled to controlled
  useEffect(() => {
    if (Array.isArray(value)) {
      setInternal(value.map(normalizeKey));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(value)]);

  // Toggle a key
  function toggleKey(k: string) {
    const key = normalizeKey(k);
    const set = new Set(selected);
    if (set.has(key)) set.delete(key);
    else set.add(key);

    const next = Array.from(set);
    if (onChange) onChange(next);
    if (!value) setInternal(next); // uncontrolled mode
  }

  // Clear all
  function clearAll() {
    if (onChange) onChange([]);
    if (!value) setInternal([]);
  }

  // Select all
  function selectAll() {
    const all = COLORS.map(c => c.key);
    if (onChange) onChange(all);
    if (!value) setInternal(all);
  }

  // Quick badge text
  const badgeText = useMemo(() => {
    if (selected.length === 0) return "Any";
    if (selected.length === COLORS.length) return "All";
    return `${selected.length} selected`;
  }, [selected.length]);

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
        aria-expanded={open}
        aria-controls="exterior-color-panel"
      >
        <span className="font-medium text-black text-lg">Exterior color</span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{badgeText}</span>
          <ChevronDownIcon
            className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open && (
        <div id="exterior-color-panel" className="mt-3">
          {/* Controls */}
          <div className="flex items-center gap-3 mb-3">
            <button
              type="button"
              onClick={selectAll}
              className="text-sm text-[#7800B0] hover:underline"
            >
              Select all
            </button>
            <span className="text-gray-300">|</span>
            <button
              type="button"
              onClick={clearAll}
              className="text-sm text-[#7800B0] hover:underline"
            >
              Clear
            </button>
          </div>

          {/* Options */}
          <div className="space-y-1.5">
            {COLORS.map((col) => {
              const isChecked = selected.includes(col.key);
              return (
                <label
                  key={col.key}
                  className="flex items-center cursor-pointer gap-3 mb-1.5 pl-0.5 group select-none"
                >
                  {/* Custom Checkbox */}
                  <span className="relative flex items-center justify-center w-6 h-6">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleKey(col.key)}
                      className="peer appearance-none w-6 h-6 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#A020F0] focus:ring-0 transition-all"
                      aria-label={`Select ${col.name}`}
                    />
                    {/* Checkmark */}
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

                  {/* Color Dot */}
                  <span
                    className="inline-block h-5 w-5 rounded-full mr-2 border border-gray-300 flex-shrink-0"
                    style={{
                      background: col.isRainbow ? col.color : undefined,
                      backgroundColor: !col.isRainbow ? col.color : undefined,
                      borderColor: col.border ? col.border : "#e5e7eb"
                    }}
                    aria-hidden="true"
                  />

                  {/* Label */}
                  <span className="text-[16px] font-normal text-black">
                    {col.name}{" "}
                    <span className="text-[15px] text-gray-600 font-normal">
                      ({col.count.toLocaleString()})
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
