"use client"

import { useState, useEffect } from "react"
import { fetchListingsPaginated } from "@/lib/api";
import { ChevronDownIcon } from "@heroicons/react/24/outline"

type BodyOption = {
    label: string
    count?: number
}

export const BODY_TYPES: BodyOption[] = [
    { label: "SUV", count: 10234 },
    { label: "Sedan", count: 8732 },
    { label: "Coupe", count: 1204 },
    { label: "Hatchback", count: 1520 },
    { label: "Wagon", count: 412 },
    { label: "Truck", count: 5231 },
    { label: "Van", count: 842 },
    { label: "Convertible", count: 298 },
    { label: "Crossover", count: 6910 },
    { label: "Minivan", count: 220 },
]

type Props = {
    value: string[]
    onChange: (vals: string[]) => void
    counts?: Record<string, number>
    conditions?: string[]
    onApply?: () => void;
}

export default function BodyType({ value, onChange, counts, initialOpen, conditions = [], onApply }: Props & { initialOpen?: boolean }) {
    const [open, setOpen] = useState<boolean>(initialOpen ?? false)

    // Local selection (applied on Apply)
    const [localSelected, setLocalSelected] = useState<string[]>(value ?? [])

    const [availableBodyTypes, setAvailableBodyTypes] = useState<BodyOption[] | null>(null)

    useEffect(() => {
        setLocalSelected(value ?? [])
    }, [value])

    useEffect(() => {
        let mounted = true
        async function load() {
            try {
                if (!mounted) return
                const perPage = 100
                let page = 1
                let allListings: Array<Record<string, unknown>> = []
                while (mounted) {
                    const res = await fetchListingsPaginated(page, perPage)
                    if (!mounted) return
                    const data = res?.data || []
                    if (!Array.isArray(data) || data.length === 0) break
                    allListings = allListings.concat(data as Array<Record<string, unknown>>)
                    const totalPages = res?.meta?.totalPages || 1
                    if (page >= totalPages) break
                    page += 1
                }

                const filteredListings = conditions.length > 0
                    ? allListings.filter((l) => {
                        const listingCondition = l?.condition ? String(l.condition).toLowerCase() : ''
                        return conditions.some(c => c.toLowerCase() === listingCondition)
                    })
                    : allListings

                const map = new Map<string, number>()
                filteredListings.forEach((l) => {
                    const raw = (l.type ?? (l as any).overview?.bodyType ?? "")
                    if (!raw) return
                    const label = String(raw).trim()
                    if (!label) return
                    map.set(label, (map.get(label) || 0) + 1)
                })

                const list: BodyOption[] = Array.from(map.entries()).map(([label, count]) => ({ label, count }))
                list.sort((a, b) => b.count! - a.count!)
                if (mounted) setAvailableBodyTypes(list)
            } catch (e) {
                console.error('Failed to load body types:', e)
                if (mounted) setAvailableBodyTypes([])
            }
        }
        load()
        return () => { mounted = false }
    }, [conditions])

    const toggle = (label: string) => {
        const labelLower = label.toLowerCase()
        const has = localSelected.some((v) => v.toLowerCase() === labelLower)
        if (has) setLocalSelected(localSelected.filter((v) => v.toLowerCase() !== labelLower))
        else setLocalSelected([...localSelected, label])
    }

    function applyFilter() {
        onChange(localSelected)
        onApply?.()
    }

    function clearFilter() {
        setLocalSelected([])
        onChange([])
    }

    return (
        <div className="border-b border-gray-200 pb-4 bg-white">
            <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center justify-between w-full text-left"
                type="button"
            >
                <span className="font-medium text-black">Body Type</span>
                <ChevronDownIcon
                    className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
            </button>

            {open && (
                <div className="mt-2">
                    {availableBodyTypes === null ? (
                        <div className="py-2 text-sm text-gray-600">Loading body types...</div>
                    ) : availableBodyTypes.length === 0 ? (
                        <div className="py-2 text-sm text-gray-600">No body types available</div>
                    ) : (
                        availableBodyTypes.map((option) => {
                            const checked = localSelected.some((v) => v.toLowerCase() === option.label.toLowerCase())
                            const displayCount = counts?.[option.label] ?? option.count
                            return (
                                <label
                                    key={option.label}
                                    className="flex items-center cursor-pointer gap-3 mb-1.5 group select-none pl-0.5"
                                >
                                    <span className="relative flex items-center justify-center w-6 h-6">
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggle(option.label)}
                                            className="peer appearance-none w-6 h-6 rounded-md border-2 border-gray-300 bg-white checked:bg-white checked:border-[#7800B0] focus:ring-0 transition-all"
                                            aria-label={`Select ${option.label}`}
                                        />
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
                                    <span className="text-[16px] font-normal text-black">
                                        {option.label}{' '}
                                        {displayCount != null && (
                                            <span className="text-[15px] text-gray-600 font-normal">({displayCount.toLocaleString()})</span>
                                        )}
                                    </span>
                                </label>
                            )
                        })
                    )}

                    {/* Apply / Clear buttons */}
                    <div className="mt-3 flex gap-3 px-0">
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
    )
}
