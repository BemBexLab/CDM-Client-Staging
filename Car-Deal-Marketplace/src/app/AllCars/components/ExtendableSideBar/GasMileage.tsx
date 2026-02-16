"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const MIN_MPG = 1;
const MAX_MPG = 131;

type Props = {
  /** Controlled value: [minMPG, maxMPG] */
  value: [number, number];
  /** Called whenever user changes the MPG range */
  onChange: (range: [number, number]) => void;
};

export default function GasMileage({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  // keep an internal mirror so dragging feels snappy
  const [range, setRange] = useState<[number, number]>([
    Math.max(MIN_MPG, Math.min(MAX_MPG, value?.[0] ?? MIN_MPG)),
    Math.max(MIN_MPG, Math.min(MAX_MPG, value?.[1] ?? MAX_MPG)),
  ]);
  const [dragging, setDragging] = useState<null | 0 | 1>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // sync internal state when parent value changes
  useEffect(() => {
    if (!Array.isArray(value) || value.length !== 2) return;
    const next: [number, number] = [
      Math.max(MIN_MPG, Math.min(MAX_MPG, value[0])),
      Math.max(MIN_MPG, Math.min(MAX_MPG, value[1])),
    ];
    // avoid loops if identical
    if (next[0] !== range[0] || next[1] !== range[1]) {
      setRange(next);
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  function clamp(val: number, min: number, max: number) {
    return Math.max(min, Math.min(max, val));
  }

  // Drag logic for slider thumbs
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
    let valuePx = Math.round(MIN_MPG + percent * (MAX_MPG - MIN_MPG));
    const [min, max] = range;

    let next: [number, number] = range;

    if (dragging === 0) {
      valuePx = clamp(valuePx, MIN_MPG, max - 1);
      next = [valuePx, max];
    } else if (dragging === 1) {
      valuePx = clamp(valuePx, min + 1, MAX_MPG);
      next = [min, valuePx];
    }

    if (next[0] !== range[0] || next[1] !== range[1]) {
      setRange(next);
      onChange(next); // notify parent immediately while dragging
    }
  }

  function onPointerLeave() {
    setDragging(null);
  }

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
        <span className="font-medium text-black text-lg">Gas mileage</span>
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
            {range[0]} MPG - {range[1]} MPG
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
              aria-label="Min MPG"
              onPointerDown={(e) => {
                e.preventDefault();
                onPointerDown(0);
              }}
              style={{
                left: `calc(${((range[0] - MIN_MPG) / (MAX_MPG - MIN_MPG)) * 100}% - 10px)`,
                touchAction: "none",
              }}
              className="absolute top-1/2 -translate-y-1/2 z-10 outline-none border-none"
            >
              <span className="block w-5 h-5 rounded-full bg-[#7800B0]"></span>
            </button>
            {/* Right Thumb */}
            <button
              type="button"
              aria-label="Max MPG"
              onPointerDown={(e) => {
                e.preventDefault();
                onPointerDown(1);
              }}
              style={{
                left: `calc(${((range[1] - MIN_MPG) / (MAX_MPG - MIN_MPG)) * 100}% - 10px)`,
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
