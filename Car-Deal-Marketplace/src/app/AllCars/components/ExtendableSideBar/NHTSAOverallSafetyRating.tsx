"use client";

import { useState, useEffect } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";

type NHTSARating = {
  stars: number;
  half?: boolean;
  label: string;
  count: number;
  isNoRating?: boolean;
};

const RATINGS: NHTSARating[] = [
  { stars: 5, label: "5 stars", count: 12640 },
  { stars: 4, half: true, label: "4+ stars", count: 18862 },
  { stars: 3, half: true, label: "3+ stars", count: 18931 },
  { stars: 0, label: "No rating", count: 23443, isNoRating: true }
];

type Props = {
  onChange: (selected: string[]) => void; // ✅ callback to parent
};

export default function NHTSAOverallSafetyRating({ onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<boolean[]>(Array(RATINGS.length).fill(false));

  const handleToggle = (idx: number) => {
    setChecked(list => {
      const copy = [...list];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  // whenever `checked` changes, notify parent
  useEffect(() => {
    const selected = RATINGS.filter((_, i) => checked[i]).map(r => r.label);
    onChange(selected);
  }, [checked, onChange]);

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black text-lg">NHTSA overall safety rating</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="mt-2">
          {RATINGS.map((option, i) => (
            <label
              key={option.label}
              className="flex items-center cursor-pointer gap-3 mb-1.5 select-none pl-0.5"
            >
              {/* Checkbox */}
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

              {/* For No Rating: Text right after checkbox */}
              {option.isNoRating ? (
                <span className="text-[16px] font-normal text-black">
                  No rating{" "}
                  <span className="text-[15px] text-gray-600 font-normal">
                    ({option.count.toLocaleString()})
                  </span>
                </span>
              ) : (
                <>
                  {/* Stars */}
                  <span className="flex items-center min-w-[110px]">
                    {Array.from({ length: 5 }).map((_, idx) => {
                      if (idx < option.stars) {
                        return (
                          <AiFillStar
                            key={idx}
                            className="text-[#FFA800] w-5 h-5 -ml-1 first:ml-0"
                          />
                        );
                      }
                      if (option.half && idx === option.stars) {
                        return (
                          <AiOutlineStar
                            key={idx}
                            className="text-[#FFA800] w-5 h-5 -ml-1"
                          />
                        );
                      }
                      return (
                        <AiOutlineStar
                          key={idx}
                          className="text-gray-300 w-5 h-5 -ml-1"
                        />
                      );
                    })}
                  </span>
                  {/* Label */}
                  <span className="text-[16px] font-normal text-black">
                    {option.label}
                    <span className="text-[15px] text-gray-600 font-normal ml-1">
                      ({option.count.toLocaleString()})
                    </span>
                  </span>
                </>
              )}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
