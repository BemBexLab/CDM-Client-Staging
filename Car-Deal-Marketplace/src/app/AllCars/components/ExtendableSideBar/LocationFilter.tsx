"use client"

import { useState, useEffect } from "react"
import { ChevronDownIcon } from "@heroicons/react/24/outline"

type Props = {
    initialZip?: string
    initialRadius?: number | 'nationwide'
    onApply?: (zip: string, radius: number | 'nationwide') => void
    onCancel?: () => void
}

// US ZIP code pattern: 5 digits, optionally followed by -4 digits
const US_ZIP_REGEX = /^\d{5}(-\d{4})?$/

export default function LocationFilter({ initialZip, initialRadius, onApply, onCancel }: Props) {
    const [open, setOpen] = useState(false)
    const [zip, setZip] = useState(initialZip ?? "")
    const [radius, setRadius] = useState<number | 'nationwide'>(initialRadius ?? 25)
    const [zipError, setZipError] = useState("")

    useEffect(() => {
        setZip(initialZip ?? "")
        setRadius(initialRadius ?? 25)
        setZipError("")
    }, [initialZip, initialRadius])

    function handleCancel() {
        setZip(initialZip ?? "")
        setRadius(initialRadius ?? 25)
        setZipError("")
        onCancel?.()
        setOpen(false)
    }

    function handleApply() {
        const trimmedZip = zip.trim()

        if (!trimmedZip) {
            setZipError("ZIP code is required")
            return
        }

        if (!US_ZIP_REGEX.test(trimmedZip)) {
            setZipError("Please enter a valid US ZIP code (5 digits)")
            return
        }

        setZipError("")
        onApply?.(trimmedZip, radius)
        setOpen(false)
    }

    function handleClear() {
        // Clear the location filter: remove zip and set to nationwide
        setZip("")
        setRadius('nationwide')
        setZipError("")
        onApply?.('', 'nationwide')
        setOpen(false)
    }

    const isApplyDisabled = zip.trim().length === 0

    return (
        <div className="border-b border-gray-200 pb-4">
            <button
                onClick={() => setOpen(o => !o)}
                className="flex items-center justify-between w-full text-left"
            >
                <span className="font-medium text-black">Location</span>
                <ChevronDownIcon className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="mt-4 bg-white rounded-lg p-5">
                    <div className="flex flex-col gap-3">
                        <label className="flex flex-col">
                            <span className="text-xs text-black mb-1">Zip code</span>
                            <input
                                type="text"
                                maxLength={10}
                                inputMode="numeric"
                                className={`w-full rounded-md border px-3 py-2 text-black focus:outline-none ${zipError ? 'border-red-500 focus:border-red-500' : 'border-gray-400 focus:border-[#7800B0]'}`}
                                value={zip}
                                onChange={(e) => {
                                    setZip(e.target.value)
                                    setZipError("")
                                }}
                                placeholder="Enter US ZIP code"
                            />
                            {zipError && <span className="text-xs text-red-500 mt-1">{zipError}</span>}
                        </label>

                        <div>
                            <span className="text-xs text-black mb-2 block">Radius</span>
                            <div className="grid grid-cols-2 gap-2">
                                {[10, 25, 50, 100].map((v) => (
                                    <label key={v} className={`flex items-center gap-2 p-2 rounded-lg border ${radius === v ? 'border-[#7800B0] bg-[#F8F0FF]' : 'border-gray-200 bg-white'} cursor-pointer`}>
                                        <input
                                            type="radio"
                                            name="location-radius"
                                            value={String(v)}
                                            checked={radius === v}
                                            onChange={() => setRadius(v)}
                                            className="w-4 h-4 accent-[#7800B0]"
                                        />
                                        <span className="text-sm text-black">{v} miles</span>
                                    </label>
                                ))}

                                <label className={`flex items-center gap-2 p-2 rounded-lg border ${radius === 'nationwide' ? 'border-[#7800B0] bg-[#F8F0FF]' : 'border-gray-200 bg-white'} cursor-pointer`}>
                                    <input
                                        type="radio"
                                        name="location-radius"
                                        value="nationwide"
                                        checked={radius === 'nationwide'}
                                        onChange={() => setRadius('nationwide')}
                                        className="w-4 h-4 accent-[#7800B0]"
                                    />
                                    <span className="text-sm text-black">Nationwide</span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={handleClear}
                                className="flex-1 h-10 rounded-md border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50"
                            >
                                Clear
                            </button>
                            <button
                                type="button"
                                onClick={handleApply}
                                disabled={isApplyDisabled}
                                aria-disabled={isApplyDisabled}
                                className={`flex-1 h-10 rounded-md text-sm transition-colors ${isApplyDisabled ? 'bg-gray-200 text-gray-400 border border-gray-200 cursor-not-allowed' : 'bg-[#7800B0] text-white hover:bg-transparent border border-[#7800B0] hover:text-[#7800B0]'}`}
                                title={isApplyDisabled ? 'Enter ZIP code to enable' : 'Apply'}
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
