"use client";

import { useState, useRef } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

// EV range constants
const RANGE_MIN = 10;
const RANGE_MAX = 460;
const RANGE_STEP = 10;

// Charging time constants
const CHARGE_MIN = 1;
const CHARGE_MAX = 16;
const CHARGE_STEP = 1;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(val, max));
}

// Generic dual-thumb slider hook for reuse
function useDualSlider(min: number, max: number, step: number, initial: [number, number]) {
  const [value, setValue] = useState<[number, number]>(initial);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState<0 | 1 | null>(null);

  function startDrag(idx: 0 | 1) {
    setDragging(idx);
  }
  function stopDrag() {
    setDragging(null);
  }

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragging === null || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const pointerX = e.clientX;
    let percent = (pointerX - rect.left) / rect.width;
    percent = clamp(percent, 0, 1);
    let rawVal = Math.round((min + percent * (max - min)) / step) * step;
    const [v0, v1] = value;
    if (dragging === 0) {
      rawVal = clamp(rawVal, min, v1 - step);
      setValue([rawVal, v1]);
    } else {
      rawVal = clamp(rawVal, v0 + step, max);
      setValue([v0, rawVal]);
    }
  }

  return {
    value,
    setValue,
    dragging,
    startDrag,
    stopDrag,
    onMove,
    trackRef
  };
}

export default function HybridAndElectric() {
  const [open, setOpen] = useState(false);

  // EV battery range
  const range = useDualSlider(RANGE_MIN, RANGE_MAX, RANGE_STEP, [RANGE_MIN, RANGE_MAX]);
  // EV charging time
  const charging = useDualSlider(CHARGE_MIN, CHARGE_MAX, CHARGE_STEP, [CHARGE_MIN, CHARGE_MAX]);

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black text-lg">
          Hybrid & electric
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="mt-4 space-y-7">
          {/* EV battery range */}
          <div>
            <div className="text-black font-normal text-[17px]">
              EV battery range
            </div>
            <div className="text-black text-base mb-2 mt-1 leading-tight">
              {range.value[0]} miles - {range.value[1]} miles
            </div>
            <div
              className="relative flex items-center h-8 select-none"
              ref={range.trackRef}
              onPointerMove={range.dragging !== null ? range.onMove : undefined}
              onPointerUp={range.dragging !== null ? range.stopDrag : undefined}
              onPointerLeave={range.dragging !== null ? range.stopDrag : undefined}
              style={{ touchAction: "none" }}
            >
              {/* Slider Track */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 bg-[#7800B0] rounded-full" />
              {/* Range Track */}
              <div
                className="absolute top-1/2 -translate-y-1/2 h-2 bg-[#7800B0] rounded-full z-10"
                style={{
                  left: `${((range.value[0] - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * 100}%`,
                  width: `${((range.value[1] - range.value[0]) / (RANGE_MAX - RANGE_MIN)) * 100}%`,
                  background: "#7800B0"
                }}
              />
              {/* Thumbs */}
              {[0, 1].map(idx => (
                <button
                  key={idx}
                  type="button"
                  aria-label={idx === 0 ? "Min range" : "Max range"}
                  onPointerDown={() => range.startDrag(idx as 0 | 1)}
                  className="absolute top-1/2 -translate-y-1/2 z-20 cursor-pointer outline-none border-none"
                  style={{
                    left: `calc(${((range.value[idx] - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * 100}% - 10px)`,
                    touchAction: "none"
                  }}
                >
                  <div className="h-5 w-5 rounded-full bg-[#7800B0] shadow" />
                </button>
              ))}
            </div>
          </div>
          {/* EV battery charging time */}
          <div>
            <div className="text-black font-normal text-[17px]">
              EV battery charging time
            </div>
            <div className="text-black text-base mb-2 mt-1 leading-tight">
              {charging.value[0]} hours - {charging.value[1]} hours
            </div>
            <div
              className="relative flex items-center h-8 select-none"
              ref={charging.trackRef}
              onPointerMove={charging.dragging !== null ? charging.onMove : undefined}
              onPointerUp={charging.dragging !== null ? charging.stopDrag : undefined}
              onPointerLeave={charging.dragging !== null ? charging.stopDrag : undefined}
              style={{ touchAction: "none" }}
            >
              {/* Slider Track */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 bg-[#7800B0] rounded-full" />
              {/* Range Track */}
              <div
                className="absolute top-1/2 -translate-y-1/2 h-2 bg-[#7800B0] rounded-full z-10"
                style={{
                  left: `${((charging.value[0] - CHARGE_MIN) / (CHARGE_MAX - CHARGE_MIN)) * 100}%`,
                  width: `${((charging.value[1] - charging.value[0]) / (CHARGE_MAX - CHARGE_MIN)) * 100}%`,
                  background: "#7800B0"
                }}
              />
              {[0, 1].map(idx => (
                <button
                  key={idx}
                  type="button"
                  aria-label={idx === 0 ? "Min charge" : "Max charge"}
                  onPointerDown={() => charging.startDrag(idx as 0 | 1)}
                  className="absolute top-1/2 -translate-y-1/2 z-20 cursor-pointer outline-none border-none"
                  style={{
                    left: `calc(${((charging.value[idx] - CHARGE_MIN) / (CHARGE_MAX - CHARGE_MIN)) * 100}% - 10px)`,
                    touchAction: "none"
                  }}
                >
                  <div className="h-5 w-5 rounded-full bg-[#7800B0] shadow" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
