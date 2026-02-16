"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { fetchAllListings } from '../../../lib/api';
import { useRouter } from 'next/navigation';

const StartYourOnlineHero = () => {
  const [allListings, setAllListings] = useState<any[]>([]);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [year, setYear] = useState<string>('');
  const [loadingMakes, setLoadingMakes] = useState(false);
  const [makesError, setMakesError] = useState<string | null>(null);
  const router = useRouter();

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
    if (year) params.set('year', year);
    const query = params.toString();
    const url = query ? `/AllCars?${query}` : '/AllCars';
    router.push(url);
  };

  return (
    <div className="relative w-full bg-[#EFE3F5]  pt-16">
      {/* Heading Section */}
      <div className="text-center px-4">
        <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-10 font-geist-mono">
          Car Shopping The Express Way
        </h2>
        <p className="text-[#626262] text-base text-[16px]">
          Get full vehicle history and schedule a test drive before heading to
          the dealer.
        </p>
      </div>

      {/* Search Form Section */}
      <div className="relative z-20 mt-10 max-w-5xl mx-auto w-full px-4">
        <div className="flex flex-col md:flex-row items-center justify-center bg-white shadow-lg overflow-hidden gap-4 p-4 sm:p-2 text-black md:h-[100px] rounded-t-2xl">
          <div className="flex flex-col sm:flex-row gap-4">

            <div className="relative flex-1">
              <select
                value={selectedMake}
                onChange={(e) => { setSelectedMake(e.target.value); setSelectedModel(''); }}
                className="w-full px-4 py-3 rounded-full bg-[#EBEBEB] text-sm sm:text-base outline-none appearance-none"
              >
                <option value="">Choose a make</option>
                {loadingMakes && <option value="">Loading...</option>}
                {!loadingMakes && makes.length === 0 && <option value="">No makes</option>}
                {makes.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 transform -translate-y-1/2 text-black text-xl font-bold">
                <FiChevronDown />
              </span>
            </div>

            <div className="relative flex-1">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={!selectedMake}
                className="w-full px-4 py-3 rounded-full bg-[#EBEBEB] text-sm sm:text-base outline-none appearance-none"
              >
                <option value="">Choose a model</option>
                {!selectedMake && <option value="">Select a make first</option>}
                {selectedMake && models.length === 0 && <option value="">No models</option>}
                {models.map((mo) => (
                  <option key={mo} value={mo}>{mo}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 transform -translate-y-1/2 text-black text-xl font-bold">
                <FiChevronDown />
              </span>
            </div>

            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-4 py-3 rounded-full bg-[#EBEBEB] text-sm sm:text-base outline-none"
              />
            </div>
          </div>

          <button onClick={handleSearch} className="bg-[#7800B0] text-white px-6 py-3 rounded-full text-sm sm:text-base whitespace-nowrap">
            Search
          </button>
        </div>
      </div>

      {/* Cars and Purple Bar */}
      <div className="relative  h-[200px] sm:h-[250px] md:h-[200px] lg:h-[120px]">
        {/* Purple Background Bar */}
        <div className="absolute inset-x-0 bottom-0 h-[80px] sm:h-[100px] md:h-[120px] bg-[#7800B0] z-0" />

        {/* Car Images */}
        <div className="absolute bottom-0 left-0 w-1/2 max-w-[300px] z-10">
          <Image
            src="/UsedCarsValue/Rectangle 17 (1).png"
            alt="Green Truck"
            width={500}
            height={300}
            className="w-full h-auto object-contain"
          />
        </div>
        <div className="absolute bottom-0 right-0 w-1/2 max-w-[300px] z-10">
          <Image
            src="/UsedCarsValue/Rectangle 18 (1).png"
            alt="Orange Truck"
            width={500}
            height={300}
            className="w-full h-auto object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default StartYourOnlineHero;
