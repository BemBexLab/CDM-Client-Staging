"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { fetchAllListings } from '../../../lib/api';
import { useRouter } from 'next/navigation';

// Moved SVGs into functional components to avoid hydration errors
const ChevronDownIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

const CertifiedPreOwnedSection = () => {
  const [allListings, setAllListings] = useState<any[]>([]);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [loadingMakes, setLoadingMakes] = useState(false);
  const [makesError, setMakesError] = useState<string | null>(null);
  const router = useRouter();

  const logos = [
    { name: 'Ford', imageUrl: '/UsedCars/image 16.png' },
    { name: 'Chevrolet', imageUrl: '/UsedCars/image 17.png' },
    { name: 'Jeep', imageUrl: '/UsedCars/image 18.png' },
    { name: 'Dodge', imageUrl: '/UsedCars/image 19.png' },
    { name: 'Toyota', imageUrl: '/UsedCars/image 20.png' },
    { name: 'Honda', imageUrl: '/UsedCars/image 21.png' },
    { name: 'BMW', imageUrl: '/UsedCars/image 22.png' },
    { name: 'GMC', imageUrl: '/UsedCars/image 23.png' },
  ];

  useEffect(() => {
    let mounted = true;
    setLoadingMakes(true);
    fetchAllListings()
      .then((res) => {
        const list = Array.isArray(res) ? res : [];
        if (!mounted) return;
        setAllListings(list);
        const uniqueMakes = Array.from(
          new Set(list.map((l: any) => l.make).filter(Boolean))
        ).sort();
        setMakes(uniqueMakes);
        setLoadingMakes(false);
      })
      .catch((e) => {
        if (!mounted) return;
        setMakesError(e?.message || String(e));
        setLoadingMakes(false);
      });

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

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedMake) params.set('make', selectedMake);
    if (selectedModel) params.set('model', selectedModel);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    const query = params.toString();
    const url = query ? `/AllCars?${query}` : '/AllCars';
    router.push(url);
  };

  return (
    <div className="max-md:pt-12 md:py-12 mt-10 md:mt-30 max-w-[1300px] flex justify-center items-center mx-auto">
      <div className="container mx-auto text-center">
        <h2 className="font-geist-mono font-bold text-[26px] md:text-[42px] text-gray-900 mb-10">
          Find Great Deals On Certified Pre-Owned Cars
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4 sm:px-6 lg:px-8">
          {/* Left Section: Search Filters */}
          <div className="bg-[#EFE3F5] rounded-2xl p-6">
            <h3 className="text-md font-geist-mono font-semibold text-gray-900 mb-4 text-center">
              Search Certified Pre-Owned by Make & Model
            </h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="relative">
                <select
                  value={selectedMake}
                  onChange={(e) => { setSelectedMake(e.target.value); setSelectedModel(''); }}
                  id="make"
                  className="block appearance-none w-full bg-gray-100 border border-gray-300 text-gray-700 py-3 px-4 pr-8 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                >
                  <option value="">All Makes</option>
                  {loadingMakes && <option value="">Loading...</option>}
                  {!loadingMakes && makes.length === 0 && <option value="">No makes</option>}
                  {makes.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <ChevronDownIcon />
                </div>
              </div>

              <div className="relative">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={!selectedMake}
                  id="model"
                  className="block appearance-none w-full bg-gray-100 border border-gray-300 text-gray-700 py-3 px-4 pr-8 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                >
                  <option value="">All Models</option>
                  {!selectedMake && <option value="">Select a make first</option>}
                  {selectedMake && models.length === 0 && <option value="">No models</option>}
                  {models.map((mo) => (
                    <option key={mo} value={mo}>{mo}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <ChevronDownIcon />
                </div>
              </div>
            </div>

            {/* Min/Max price row (replaces Zip/Radius) */}
            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 mb-4 items-center">
              <div className="relative">
                <label htmlFor="minPrice" className="sr-only">Min Price</label>
                <div className="relative rounded-full">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</div>
                  <input
                    autoComplete="off"
                    type="text"
                    name="minPrice"
                    id="minPrice"
                    className="block w-full bg-gray-100 border border-gray-300 text-gray-700 py-3 px-4 pl-7 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                    placeholder="Min Price"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="text-[#282828] text-base font-medium text-center select-none">
                to
              </div>

              <div className="relative">
                <label htmlFor="maxPrice" className="sr-only">Max Price</label>
                <div className="relative rounded-full">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</div>
                  <input
                    autoComplete="off"
                    type="text"
                    name="maxPrice"
                    id="maxPrice"
                    className="block w-full bg-gray-100 border border-gray-300 text-gray-700 py-3 px-4 pl-7 rounded-full leading-tight focus:outline-none focus:bg-white focus:border-purple-500"
                    placeholder="Max Price"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSearch}
              className="bg-[#7800B0] text-white border-2 border-[#EFE3F5] font-bold py-3 px-6 rounded-full md:w-1/2 transition duration-200 ease-in-out hover:bg-white hover:text-[#7800B0] hover:border-[#7800B0] focus:outline-none focus:ring-2 focus:ring-[#7800B0] focus:ring-offset-2"
            >
              Search Certified Pre-Owned
            </button>
          </div>

          {/* Right Section: Logos */}
          <div className="bg-white p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-left">
              Browse Certified Pre-Owned Vehicles
            </h3>

            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {logos.map((logo) => (
                <div key={logo.name} className="flex items-center justify-center h-16">
                  <Image
                    src={logo.imageUrl}
                    alt={logo.name}
                    height={60}
                    width={120}
                    objectFit="contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertifiedPreOwnedSection;
