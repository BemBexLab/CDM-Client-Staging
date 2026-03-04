'use client';

import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button';
import { useRouter } from 'next/navigation';
import { fetchAllListings, fetchListingsPaginated } from '../../../lib/api';

// Dynamically loaded ZipCodeInput to avoid hydration error
const ZipCodeInput = dynamic(() => Promise.resolve(() => (
  <div className="relative">
    <label htmlFor="zip" className="sr-only">Zip Code</label>
    <div className="relative rounded-full shadow-sm">
      <input
        autoComplete="new-password" // Prevent extensions like LastPass from injecting DOM
        type="text"
        name="zip"
        id="zip"
        className="block w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
        placeholder="Zip"
      />
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
        <svg
          className="h-6 w-6 text-white bg-[#7800B0] border-[4px] border-[#7800B0] rounded-full cursor-pointer"
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </div>
  </div>
)), { ssr: false });

const ByMakeAndModalSection = () => {
  const [allListings, setAllListings] = useState<any[]>([]);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [loadingMakes, setLoadingMakes] = useState(false);
  const [makesError, setMakesError] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    setLoadingMakes(true);

    async function loadAllListings() {
      try {
        // Fetch all paginated listings by iterating through all pages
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

        if (!mounted) return;

        // Filter to only show "Used" condition listings
        const usedListings = allListings.filter((l: any) => {
          const condition = l?.condition ? String(l.condition).toLowerCase().trim() : '';
          return condition === 'used';
        });

        setAllListings(usedListings);
        const uniqueMakes = Array.from(
          new Set(usedListings.map((l: any) => l.make).filter(Boolean))
        ).sort();
        setMakes(uniqueMakes);
        setLoadingMakes(false);
      } catch (e) {
        if (!mounted) return;
        setMakesError(e?.message || String(e));
        setLoadingMakes(false);
      }
    }

    loadAllListings();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedMake) {
      setModels([]);
      return;
    }
    const ms = Array.from(
      new Set(
        allListings
          .filter((l: any) => l.make === selectedMake)
          .map((l: any) => l.model)
          .filter(Boolean)
      )
    ).sort();
    setModels(ms);
  }, [selectedMake, allListings]);

  return (
    <div className="mt-20">
      <h2 className="text-2xl md:text-[26px] font-semibold font-geist-mono text-gray-900 text-center mb-6">By Make & Modal</h2>
      <div className="bg-white py-10 rounded-lg border border-[#EEEEEE] w-full max-w-3xl mx-auto">
        <div className="px-6">
          <div className="grid grid-cols-2 gap-6 mb-4">
            <div className="relative">
              <select
                value={selectedMake}
                onChange={(e) => {
                  const mk = e.target.value;
                  setSelectedMake(mk);
                  setSelectedModel('');
                }}
                className="block appearance-none w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 pr-8 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                id="make"
              >
                <option value="">All Makes</option>
                {loadingMakes && <option value="">Loading...</option>}
                {!loadingMakes && makes.length === 0 && <option value="">No makes</option>}
                {makes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 ">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>

            <div className="relative">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={!selectedMake}
                className="block appearance-none w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 pr-8 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                id="model"
              >
                <option value="">All Models</option>
                {!selectedMake && <option value="">Select a make first</option>}
                {selectedMake && models.length === 0 && <option value="">No models</option>}
                {models.map((mo) => (
                  <option key={mo} value={mo}>
                    {mo}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] gap-3 mb-4 items-center">
            {/* Min Price */}
            <div className="relative">
              <label htmlFor="minPrice" className="sr-only">Min Price</label>
              <div className="relative rounded-full">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</div>
                <input
                  autoComplete="off"
                  type="text"
                  name="minPrice"
                  id="minPrice"
                  className="block w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 pl-7 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
            </div>

            {/* "to" text */}
            <div className="text-[#282828] text-base font-medium text-center select-none">
              to
            </div>

            {/* Max Price */}
            <div className="relative">
              <label htmlFor="maxPrice" className="sr-only">Max Price</label>
              <div className="relative rounded-full">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</div>
                <input
                  autoComplete="off"
                  type="text"
                  name="maxPrice"
                  id="maxPrice"
                  className="block w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 pl-7 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* <div className="grid grid-cols-2 gap-6 mb-6">
            <ZipCodeInput />

            <div className="relative">
              <select
                className="block appearance-none w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 pr-8 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                id="radius"
              >
                <option>Radius</option>
                <option>25 mi</option>
                <option>50 mi</option>
                <option>75 mi</option>
                <option>100 mi</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2  text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div> */}

          <Button
            className="bg-[#7800B0] hover:bg-white hover:border-[1px] border-[#7800B0] text-white hover:text-[#7800B0] font-bold px-4 py-3 md:px-8 rounded-full md:w-1/4 mx-auto block focus:outline-none focus:shadow-outline"
            type="button"
            onClick={() => {
              const params = new URLSearchParams();
              if (selectedMake) params.set('make', selectedMake);
              if (selectedModel) params.set('model', selectedModel);
              if (minPrice) params.set('minPrice', minPrice);
              if (maxPrice) params.set('maxPrice', maxPrice);
              params.set('condition', 'Used'); // Ensure we stay on used cars
              const query = params.toString();
              const url = query ? `/UsedCar?${query}#listings` : '/UsedCar#listings';
              router.push(url);
            }}
          >
            Get Your Offers
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ByMakeAndModalSection;
