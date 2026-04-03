"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"

const MIN = 0
const MAX = 200000
const STEP = 5000

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

type Props = {
  // range [min, max] in miles; null = Any (no constraint)
  value?: [number, number] | null
  onChange?: (r: [number, number] | null) => void
  onApply?: () => void
}

export default function Mileage({ value, onChange, onApply }: Props) {
  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<[number, number]>(value ?? [MIN, MAX])
  const [minInput, setMinInput] = useState<string>("")
  const [maxInput, setMaxInput] = useState<string>("")
  const [activeHandle, setActiveHandle] = useState<"min" | "max" | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (value) {
      setRange(value)
      setMinInput(String(value[0]))
      setMaxInput(String(value[1]))
    } else {
      // When parent says Any, reset UI but keep range defaults
      setMinInput("")
      setMaxInput("")
      setRange([MIN, MAX])
    }
  }, [value])

  const percentFor = (v: number) => {
    const percent = ((v - MIN) / (MAX - MIN)) * 100
    return Math.max(0, Math.min(100, percent))
  }

  function setRangeAndNotify(next: [number, number] | null) {
    if (next) {
      setRange(next)
      setMinInput(String(next[0]))
      setMaxInput(String(next[1]))
    } else {
      // null means Any
      setRange([MIN, MAX])
      setMinInput("")
      setMaxInput("")
    }
  }

  // Apply current local range to parent. If full range, treat as Any (null).
  function applyFilter() {
    if (range[0] === MIN && range[1] === MAX) {
      onChange?.(null)
    } else {
      onChange?.(range)
    }
    onApply?.()
  }

  // Clear the filter: reset to Any and notify parent
  function clearFilter() {
    setRangeAndNotify(null)
    onChange?.(null)
  }

  const handlePointerDown = (handle: "min" | "max", e: React.PointerEvent) => {
    e.preventDefault()
    setActiveHandle(handle)
    const slider = sliderRef.current
    if (!slider) return

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const rect = slider.getBoundingClientRect()
      const x = moveEvent.clientX
      const percentage = clamp((x - rect.left) / rect.width, 0, 1)
      const rawValue = MIN + percentage * (MAX - MIN)
      const steppedValue = Math.round(rawValue / STEP) * STEP

      if (handle === "min") {
        const newMin = clamp(steppedValue, MIN, range[1] - STEP)
        setRangeAndNotify([newMin, range[1]])
      } else {
        const newMax = clamp(steppedValue, range[0] + STEP, MAX)
        setRangeAndNotify([range[0], newMax])
      }
    }

    const handlePointerUp = () => {
      document.removeEventListener("pointermove", handlePointerMove)
      document.removeEventListener("pointerup", handlePointerUp)
      setActiveHandle(null)
    }

    document.addEventListener("pointermove", handlePointerMove)
    document.addEventListener("pointerup", handlePointerUp)
  }

  const handleInputBlur = (type: "min" | "max", valueStr: string) => {
    const parsed = Number(valueStr.replace(/,/g, ""))
    if (!isNaN(parsed) && isFinite(parsed)) {
      // Use the exact entered value for inputs (no snapping to STEP).
      // Snapping is only applied when dragging the slider; typed
      // values should be respected by the user.
      const clamped = clamp(parsed, MIN, MAX)

      if (type === "min") {
        const nextMin = Math.min(clamped, range[1])
        setRangeAndNotify([nextMin, range[1]])
      } else {
        const nextMax = Math.max(clamped, range[0])
        setRangeAndNotify([range[0], nextMax])
      }
    }
  }

  const formatInputValue = (value: string) => {
    if (!value) return ""
    const num = Number(value.replace(/,/g, ""))
    return isNaN(num) ? value : num.toLocaleString()
  }

  const displaySummary = () => {
    if (value == null) return "Any"
    if (range[0] === MIN && range[1] === MAX) return "Any"
    return `${range[0].toLocaleString()} - ${range[1].toLocaleString()} mi`
  }

  return (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black">Mileage</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-4 bg-white rounded-lg p-5">
          <div className="flex flex-col gap-3">
            <div className="mb-1 text-black text-lg font-normal flex items-center justify-between">
              {/* <span>{displaySummary()}</span>
              {value != null && (
                <button
                  type="button"
                  onClick={clearFilter}
                  className="text-sm text-[#7800B0] underline"
                >
                  Clear
                </button>
              )} */}
            </div>

            <label className="flex flex-col">
              <span className="text-xs text-black mb-1">Min</span>
              <input
                type="text"
                inputMode="numeric"
                className="w-full rounded-md border border-gray-400 px-3 py-2 text-black focus:outline-none focus:border-[#7800B0]"
                value={formatInputValue(minInput)}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d,]/g, "")
                  setMinInput(val)
                }}
                onBlur={() => handleInputBlur("min", minInput)}
                placeholder="0"
              />
            </label>

            <label className="flex flex-col">
              <span className="text-xs text-black mb-1">Max</span>
              <input
                type="text"
                inputMode="numeric"
                className="w-full rounded-md border border-gray-400 px-3 py-2 text-black focus:outline-none focus:border-[#7800B0]"
                value={formatInputValue(maxInput)}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d,]/g, "")
                  setMaxInput(val)
                }}
                onBlur={() => handleInputBlur("max", maxInput)}
                placeholder={MAX.toLocaleString()}
              />
            </label>

            <div className="mt-4 w-full">
              <div className="relative h-12 w-full px-3" ref={sliderRef}>
                <div className="absolute left-3 right-3 top-6 h-1 rounded bg-gray-200" />

                <div
                  className="absolute top-6 h-1 rounded bg-gradient-to-r from-[#7800B0] to-[#620091]"
                  style={{
                    left: `calc(${percentFor(range[0])}% + 3px)`,
                    width: `calc(${percentFor(range[1]) - percentFor(range[0])}% - 6px)`,
                  }}
                />

                <div
                  className="absolute top-6 transform -translate-y-1/2 z-30 cursor-pointer"
                  style={{ left: `calc(${percentFor(range[0])}% + 3px)` }}
                  onPointerDown={(e) => handlePointerDown("min", e)}
                >
                  <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center shadow-md border border-gray-300 transition-transform hover:scale-110 active:scale-95">
                    <div className="h-4 w-4 rounded-full bg-[#7800B0]" />
                  </div>
                </div>

                <div
                  className="absolute top-6 transform -translate-y-1/2 z-40 cursor-pointer"
                  style={{ left: `calc(${percentFor(range[1])}% + 3px)` }}
                  onPointerDown={(e) => handlePointerDown("max", e)}
                >
                  <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center shadow-md border border-gray-300 transition-transform hover:scale-110 active:scale-95">
                    <div className="h-4 w-4 rounded-full bg-[#7800B0]" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs text-gray-600 mt-2 px-1">
                <div>{`${range[0].toLocaleString()} mi`}</div>
                <div>{`${range[1].toLocaleString()} mi`}</div>
              </div>
              {/* Apply / Clear buttons */}
              <div className="mt-4 flex gap-3">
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
          </div>
        </div>
      )}
    </div>
  )
}
