"use client";

import { useState, useEffect } from "react";
import { fetchAllListings, fetchListingsPaginated } from "@/lib/api";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

type MakeOption = { label: string; count: number };

export const MAKES: MakeOption[] = [
  { label: "Acura", count: 1059 },
  { label: "Alfa Romeo", count: 160 },
  { label: "Aston Martin", count: 11 },
  { label: "Audi", count: 1310 },
  { label: "Bently", count: 160 }, // note: data says Bently
  { label: "BMW", count: 2660 },
  { label: "Buick", count: 437 },
  { label: "Cadillac", count: 942 },
  { label: "Chevrolet", count: 2359 },
  { label: "Chrysler", count: 1 },
  { label: "Dodge", count: 778 },
  { label: "Ferrari", count: 2 },
  { label: "Fisker", count: 7 },
  { label: "Ford", count: 2566 },
  { label: "Genesis", count: 142 },
  { label: "Honda", count: 142 },
];

// Basic models map for each make - used by Model dropdown in the listing page
export const MODELS: Record<string, string[]> = {
  Acura: ["MDX", "RDX", "TLX", "Integra"],
  "Alfa Romeo": ["Giulia", "Stelvio"],
  "Aston Martin": ["DB11", "Vantage"],
  Audi: ["A4", "A6", "Q5", "Q7"],
  Bently: ["Continental"],
  BMW: ["3 Series", "5 Series", "X3", "X5"],
  Buick: ["Enclave", "Encore"],
  Cadillac: ["Escalade", "XT5"],
  Chevrolet: ["Equinox", "Tahoe", "Malibu", "Camaro"],
  Chrysler: ["300"],
  Dodge: ["Charger", "Challenger", "Durango"],
  Ferrari: ["488", "Portofino"],
  Fisker: ["Ocean"],
  Ford: ["F-150", "Escape", "Explorer", "Mustang"],
  Genesis: ["G70", "G80"],
  Honda: ["Accord", "Civic", "CR-V", "Pilot"],
  Mazda: ["CX-5", "Mazda3", "CX-9"],
  Nissan: ["Altima", "Rogue", "Sentra"],
  Toyota: ["Camry", "Corolla", "RAV4", "Highlander"],
};

type Props = {
  value: string[];                    // selected makes, e.g. ["Toyota","Ford"]
  onChange: (vals: string[]) => void; // setter from parent
  conditions?: string[];              // filter by conditions (e.g. ["Used"])
  onApply?: () => void;               // callback when Apply button is clicked
  availableOptions?: MakeOption[] | null; // optional precomputed make options (skip fetching when provided)
};

export default function Make({ value, onChange, conditions = [], onApply, availableOptions }: Props) {
  const [open, setOpen] = useState<boolean>(false);
  const [availableMakes, setAvailableMakes] = useState<MakeOption[] | null>(null);
  // Local selection is applied only when user clicks Apply
  const [localSelected, setLocalSelected] = useState<string[]>(value ?? []);

  // Keep local selection in sync when parent value changes
  useEffect(() => {
    setLocalSelected(value ?? []);
  }, [value]);

  useEffect(() => {
    let mounted = true;

    // If parent provided precomputed options, use those and skip fetching
    if (availableOptions !== undefined) {
      setAvailableMakes(availableOptions);
      return () => { mounted = false; };
    }

    async function load() {
      try {
        if (!mounted) return;

        // Fetch all paginated listings by iterating pages
        const perPage = 100;
        let page = 1;
        let allListings: Array<Record<string, unknown>> = [];

        while (mounted) {
          const res = await fetchListingsPaginated(page, perPage);
          if (!mounted) return;
          const data = res?.data || [];
          allListings = allListings.concat(Array.isArray(data) ? data : []);

          const totalPages = res?.meta?.totalPages || 1;
          if (page >= totalPages) break;
          page += 1;
        }

        // Filter listings by conditions if any are provided
        const filteredListings = conditions.length > 0
          ? allListings.filter((l) => {
            const listingCondition = l?.condition ? String(l.condition).toLowerCase() : '';
            return conditions.some(c => c.toLowerCase() === listingCondition);
          })
          : allListings;

        const map = new Map<string, number>();
        filteredListings.forEach((r) => {
          const mk = r?.make ? String(r.make) : null;
          if (mk) map.set(mk, (map.get(mk) || 0) + 1);
        });
        const list: MakeOption[] = Array.from(map.entries()).map(([label, count]) => ({ label, count }));
        list.sort((a, b) => b.count - a.count);
        if (mounted) setAvailableMakes(list);
      } catch (e) {
        console.error("Failed to populate makes:", e);
        if (mounted) setAvailableMakes([]);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [conditions, availableOptions]);

  const toggle = (label: string) => {
    if (localSelected.includes(label)) {
      setLocalSelected(localSelected.filter((v) => v !== label));
    } else {
      setLocalSelected([...localSelected, label]);
    }
  };

  function applyFilter() {
    onChange(localSelected);
    onApply?.();
  }

  function clearFilter() {
    setLocalSelected([]);
    onChange([]);
  }

  return (
    <div className="border-b border-gray-200 pb-4 bg-white">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-left"
        type="button"
      >
        <span className="font-medium text-black">Make</span>
        <ChevronDownIcon
          className={`h-5 w-5 text-black transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-2">
          {availableMakes === null ? (
            <div className="py-2 text-sm text-gray-600">Loading makes...</div>
          ) : availableMakes.length === 0 ? (
            <div className="py-2 text-sm text-gray-600">No makes available</div>
          ) : (
            availableMakes.map((option) => {
              const checked = localSelected.includes(option.label);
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
                    {option.label}{" "}
                    <span className="text-[15px] text-gray-600 font-normal">
                      ({option.count.toLocaleString()})
                    </span>
                  </span>
                </label>
              );
            })
          )}

          {localSelected.length > 0 && (
            <button
              type="button"
              onClick={clearFilter}
              className="mt-2 text-sm text-[#7800B0] underline"
            >
              Clear
            </button>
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
  );
}


