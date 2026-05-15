"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"

const MIN = 0
const MAX = 200000
const STEP = 500

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

type Props = {
  value?: [number, number]
  onChange?: (r: [number, number]) => void
  onApply?: () => void
  title?: string
}

export default function PriceAndPayment({ value, onChange, onApply, title = "Price & payment" }: Props) {
  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<[number, number]>(value ?? [MIN, MAX])
  const [minInput, setMinInput] = useState<string>("")
  const [maxInput, setMaxInput] = useState<string>("")
  const [activeHandle, setActiveHandle] = useState<"min" | "max" | null>(null)
  const sliderRef = useRef<HTMLDivElement>(null)

  // Sync when parent updates the value prop
  useEffect(() => {
    if (value) {
      setRange(value)
      setMinInput(String(value[0]))
      setMaxInput(String(value[1]))
    } else {
      setMinInput("")
      setMaxInput("")
    }
  }, [value])

  // Clamp percentage between 0 and 100 to prevent handles from disappearing
  const percentFor = (v: number) => {
    const percent = ((v - MIN) / (MAX - MIN)) * 100
    return Math.max(0, Math.min(100, percent)) // Ensure percentage stays within bounds
  }

  function setRangeAndNotify(next: [number, number]) {
    setRange(next)
    setMinInput(String(next[0]))
    setMaxInput(String(next[1]))
  }

  // Apply current local range to parent
  function applyFilter() {
    onChange?.(range)
    onApply?.()
  }

  // Clear the filter: reset to full range and notify parent
  function clearFilter() {
    const full: [number, number] = [MIN, MAX]
    setRange(full)
    setMinInput("")
    setMaxInput("")
    onChange?.(full)
  }

  // Handle pointer events for draggable thumbs
  const handlePointerDown = (handle: "min" | "max", e: React.PointerEvent) => {
    e.preventDefault()
    setActiveHandle(handle)
    const slider = sliderRef.current
    if (!slider) return

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const rect = slider.getBoundingClientRect()
      const x = moveEvent.clientX
      // Clamp the percentage calculation to avoid floating point issues
      const percentage = clamp((x - rect.left) / rect.width, 0, 1)
      const rawValue = MIN + percentage * (MAX - MIN)
      const steppedValue = Math.round(rawValue / STEP) * STEP

      if (handle === "min") {
        const newMin = clamp(steppedValue, MIN, range[1] - STEP)
        setRange(newMin === range[0] ? range : [newMin, range[1]])
        setMinInput(String(clamp(steppedValue, MIN, range[1] - STEP)))
      } else {
        const newMax = clamp(steppedValue, range[0] + STEP, MAX)
        setRange(newMax === range[1] ? range : [range[0], newMax])
        setMaxInput(String(clamp(steppedValue, range[0] + STEP, MAX)))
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

  // Handle input changes with better validation
  const handleInputBlur = (type: "min" | "max", value: string) => {
    const parsed = Number(value.replace(/,/g, '')) // Remove commas for parsing
    if (!isNaN(parsed) && isFinite(parsed)) {
      const rounded = Math.round(parsed / STEP) * STEP
      const clamped = clamp(rounded, MIN, MAX)

      if (type === "min") {
        const nextMin = Math.min(clamped, range[1])
        const next: [number, number] = [nextMin, range[1]]
        setRange(next)
        setMinInput(String(nextMin))
      } else {
        const nextMax = Math.max(clamped, range[0])
        const next: [number, number] = [range[0], nextMax]
        setRange(next)
        setMaxInput(String(nextMax))
      }
    }
  }

  // Format input values for display
  const formatInputValue = (value: string) => {
    if (!value) return ""
    const num = Number(value.replace(/,/g, ''))
    return isNaN(num) ? value : num.toLocaleString()
  }

  return (
    <div className="border-b border-gray-200 pb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-medium text-black">{title}</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-4 bg-white rounded-lg p-5">
          <div className="flex flex-col gap-3">
            <label className="flex flex-col">
              <span className="text-xs text-black mb-1">Min</span>
              <input
                type="text"
                inputMode="numeric"
                className="w-full rounded-md border border-gray-400 px-3 py-2 text-black focus:outline-none focus:border-[#7800B0]"
                value={formatInputValue(minInput)}
                onChange={(e) => {
                  // Allow only numbers and commas
                  const val = e.target.value.replace(/[^\d,]/g, '')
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
                  // Allow only numbers and commas
                  const val = e.target.value.replace(/[^\d,]/g, '')
                  setMaxInput(val)
                }}
                onBlur={() => handleInputBlur("max", maxInput)}
                placeholder={MAX.toLocaleString()}
              />
            </label>

            {/* Range slider with two handles - Fixed version */}
            <div className="mt-4 w-full">
              <div className="relative h-12 w-full px-3" ref={sliderRef}>
                {/* Background track - with padding to accommodate handles */}
                <div className="absolute left-3 right-3 top-6 h-1 rounded bg-gray-200" />

                {/* Selected range highlight */}
                <div
                  className="absolute top-6 h-1 rounded bg-gradient-to-r from-[#7800B0] to-[#620091]"
                  style={{
                    left: `calc(${percentFor(range[0])}% + 3px)`,
                    width: `calc(${percentFor(range[1]) - percentFor(range[0])}% - 6px)`,
                  }}
                />

                {/* Min handle */}
                <div
                  className="absolute top-6 transform -translate-y-1/2 z-30 cursor-pointer"
                  style={{
                    left: `calc(${percentFor(range[0])}% + 3px)`,
                  }}
                  onPointerDown={(e) => handlePointerDown("min", e)}
                >
                  <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center shadow-md border border-gray-300 transition-transform hover:scale-110 active:scale-95">
                    <div className="h-4 w-4 rounded-full bg-[#7800B0]" />
                  </div>
                </div>

                {/* Max handle */}
                <div
                  className="absolute top-6 transform -translate-y-1/2 z-40 cursor-pointer"
                  style={{
                    left: `calc(${percentFor(range[1])}% + 3px)`,
                  }}
                  onPointerDown={(e) => handlePointerDown("max", e)}
                >
                  <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center shadow-md border border-gray-300 transition-transform hover:scale-110 active:scale-95">
                    <div className="h-4 w-4 rounded-full bg-[#7800B0]" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs text-gray-600 mt-2 px-1">
                <div>{`$${range[0].toLocaleString()}`}</div>
                <div>{`$${range[1].toLocaleString()}`}</div>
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