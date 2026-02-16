"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const MIN = 0;
const MAX = 1000;

type Props = {
  /** Current selected range in days (inclusive). Example: [1, 30] */
  value: [number, number];
  /** Called whenever the range changes */
  onChange: (range: [number, number]) => void;
};

export default function DaysOnMarket({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<[number, number]>([
    value?.[0] ?? MIN,
    value?.[1] ?? MAX,
  ]);
  const [dragging, setDragging] = useState<null | 0 | 1>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Keep internal state in sync with parent value
  useEffect(() => {
    const v0 = value?.[0] ?? MIN;
    const v1 = value?.[1] ?? MAX;
    if (v0 !== range[0] || v1 !== range[1]) {
      setRange([v0, v1]);
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  function clamp(val: number, min: number, max: number) {
    return Math.max(min, Math.min(max, val));
  }

  // Pointer (mouse/touch) logic for slider
  function onPointerDown(idx: 0 | 1) {
    setDragging(idx);
  }
  function onPointerUp() {
    setDragging(null);
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragging === null || !trackRef.current) return;

    const rect = trackRef.current.getBoundingClientRect();
    const clientX = e.clientX;
    const percent = clamp((clientX - rect.left) / rect.width, 0, 1);
    let valueFromPointer = Math.round(MIN + percent * (MAX - MIN));
    const [min, max] = range;

    if (dragging === 0) {
      valueFromPointer = clamp(valueFromPointer, MIN, max - 1);
      const next: [number, number] = [valueFromPointer, max];
      setRange(next);
      onChange(next);
    } else if (dragging === 1) {
      valueFromPointer = clamp(valueFromPointer, min + 1, MAX);
      const next: [number, number] = [min, valueFromPointer];
      setRange(next);
      onChange(next);
    }
  }

  // For touch events outside track
  function onPointerLeave() {
    setDragging(null);
  }

  // Handle touch/mouse move when dragging
  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragging !== null) onPointerMove(e);
  }

  return (
    <div className="border-b border-gray-200 pb-4 bg-white select-none">
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black text-lg">Days on market</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="mt-3">
          {/* Range label */}
          <div className="text-black text-base mb-3 mt-1 leading-tight">
            {range[0].toLocaleString()} days -{" "}
            {range[1] === MAX
              ? "1,000+ days"
              : `${range[1].toLocaleString()} days`}
          </div>
          {/* Slider */}
          <div
            ref={trackRef}
            className="relative flex items-center h-7 touch-none"
            style={{ userSelect: "none" }}
            onPointerMove={handlePointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerLeave}
          >
            {/* Track */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-[#7800B0] rounded-full" />
            {/* Left Thumb */}
            <button
              type="button"
              aria-label="Min days"
              onPointerDown={(e) => {
                e.preventDefault();
                onPointerDown(0);
              }}
              style={{
                left: `calc(${((range[0] - MIN) / (MAX - MIN)) * 100}% - 10px)`,
                touchAction: "none",
              }}
              className="absolute top-1/2 -translate-y-1/2 z-10 outline-none border-none"
            >
              <span className="block w-5 h-5 rounded-full bg-[#7800B0]"></span>
            </button>
            {/* Right Thumb */}
            <button
              type="button"
              aria-label="Max days"
              onPointerDown={(e) => {
                e.preventDefault();
                onPointerDown(1);
              }}
              style={{
                left: `calc(${((range[1] - MIN) / (MAX - MIN)) * 100}% - 10px)`,
                touchAction: "none",
              }}
              className="absolute top-1/2 -translate-y-1/2 z-10 outline-none border-none"
            >
              <span className="block w-5 h-5 rounded-full bg-[#7800B0]"></span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
