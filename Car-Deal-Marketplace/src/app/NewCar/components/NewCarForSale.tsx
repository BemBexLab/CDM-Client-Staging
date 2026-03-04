'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Button from '../../../components/Button';
import { FiChevronDown } from "react-icons/fi";
import { fetchAllListings, fetchListingsPaginated } from '../../../lib/api';
import { cards } from '@/app/Data/BodyTypeData'; // <-- Your imported cards

const LocationIcon = dynamic(
  () =>
    Promise.resolve(() => (
      <svg
        className="h-5 w-5 text-purple-500"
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
    )),
  { ssr: false }
);

const NewCarForSale = () => {
  const [zipCode, setZipCode] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(4);
  const [allListings, setAllListings] = useState<any[]>([]);
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [selectedMake, setSelectedMake] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [loadingMakes, setLoadingMakes] = useState(false);
  const [makesError, setMakesError] = useState<string | null>(null);

  // Update cardsPerView based on screen size
  useEffect(() => {
    const updateCardsPerView = () => {
      const width = window.innerWidth;
      if (width < 640) setCardsPerView(1); // sm: 1 card
      else if (width < 768) setCardsPerView(2); // small tablets
      else if (width < 1024) setCardsPerView(3); // md: 3 cards
      else setCardsPerView(4); // lg and up: 4 cards
    };

    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, []);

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

        // Filter to only show "New" condition listings
        const newListings = allListings.filter((l: any) => {
          const condition = l?.condition ? String(l.condition).toLowerCase().trim() : '';
          return condition === 'new';
        });

        setAllListings(newListings);
        const uniqueMakes = Array.from(
          new Set(newListings.map((l: any) => l.make).filter(Boolean))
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

  const visibleCards = cards.slice(currentIndex, currentIndex + cardsPerView);

  const handleNext = () => {
    if (currentIndex < cards.length - cardsPerView) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const router = useRouter();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (selectedMake) params.set('make', selectedMake);
    if (selectedModel) params.set('model', selectedModel);
    if (zipCode) params.set('year', zipCode);
    params.set('condition', 'New'); // Ensure we stay on new cars

    const query = params.toString();
    const url = query ? `/NewCar?${query}#listings` : '/NewCar#listings';
    router.push(url);
  };

  return (
    <div className="bg-white py-12 mt-20">
      <div className="container mx-auto px-4 text-center">
        <h2 className="font-geist-mono  text-[36px] md:text-[42px] font-bold text-gray-900 mb-2">
          New Cars For Sale
          <div className="w-1/7 border-b-4 border-[#7800B0] mx-auto"></div>
        </h2>
        <p className="text-gray-600 mb-8 text-sm">
          Find one that fits your needs and your budget.
        </p>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
          <div className="relative w-full sm:w-32 md:w-42 lg:w-52">
            <select
              value={selectedMake}
              onChange={(e) => {
                const mk = e.target.value;
                setSelectedMake(mk);
                setSelectedModel('');
              }}
              className="w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-700 py-3 px-4 rounded-full focus:outline-none focus:border-purple-500 appearance-none"
            >
              <option value="">All makes</option>
              {loadingMakes && <option value="">Loading...</option>}
              {!loadingMakes && makes.length === 0 && <option value="">No makes</option>}
              {makes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600 text-lg" />
          </div>

          <div className="relative w-full sm:w-32 md:w-42 lg:w-52 mt-2">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={!selectedMake}
              className="w-full bg-[#EBEBEB] border border-[#EBEBEB] text-gray-500 py-3 px-4 rounded-full focus:outline-none focus:border-purple-500 appearance-none"
            >
              <option value="">All models</option>
              {!selectedMake && <option value="">Select a make first</option>}
              {selectedMake && models.length === 0 && <option value="">No models</option>}
              {models.map((mo) => (
                <option key={mo} value={mo}>
                  {mo}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600 text-lg" />
          </div>

          <div className="relative w-full sm:w-32 md:w-42 lg:w-52">
            <input
              type="text"
              name="year"
              id="year"
              className="w-full bg-[#EBEBEB] border-[#EBEBEB] text-gray-700 py-3 px-4 rounded-full focus:outline-none focus:border-purple-500"
              placeholder="Year"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
            />
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
              <LocationIcon />
            </div>
          </div>
          <Button
            className=" text-white font-bold py-3 px-10 rounded-full transition"
            type="button"
            onClick={handleSearch}
          >
            Search
          </Button>
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10 transition-opacity ${currentIndex === 0 ? 'opacity-40 cursor-not-allowed' : 'opacity-100'
              }`}
            aria-label="Previous"
          >
            <svg className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Cards */}
          <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-${cardsPerView} gap-4 px-8`}>
            {visibleCards.map((car, index) => (
              <div
                key={index}
                role="button"
                tabIndex={0}
                onClick={() => {
                  const params = new URLSearchParams();
                  const body = car?.body ?? car?.title;
                  if (body) params.set('bodyTypes', body);
                  params.set('condition', 'New');
                  params.set('open', 'body');
                  router.push(`/NewCar?${params.toString()}#listings`);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    const params = new URLSearchParams();
                    const body = car?.body ?? car?.title;
                    if (body) params.set('bodyTypes', body);
                    params.set('condition', 'New');
                    params.set('open', 'body');
                    router.push(`/NewCar?${params.toString()}#listings`);
                  }
                }}
                className="p-4 group cursor-pointer hover:shadow-lg rounded-md focus:outline-none"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{car.title}</h3>
                <div className="relative w-full h-40 overflow-hidden rounded-md">
                  <Image
                    src={car.imgSrc}
                    alt={car.title}
                    layout="fill"
                    objectFit="contain"
                    className='group-hover:scale-110 transform transition-transform duration-300 ease-in-out'
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            disabled={currentIndex >= cards.length - cardsPerView}
            className={`absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10 transition-opacity ${currentIndex >= cards.length - cardsPerView ? 'opacity-40 cursor-not-allowed' : 'opacity-100'
              }`}
            aria-label="Next"
          >
            <svg className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewCarForSale;
