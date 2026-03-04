"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { MapPinIcon } from "@heroicons/react/24/solid";
import CarCardGrid from "@/app/AllCars/components/CarCards/CarCards"; // <-- import your card grid component here!

import LocationAndDelivery from "./ExtendableSideBar/LocationAndDelivery";
import PriceAndPayment from "./ExtendableSideBar/PriceAndPayment";
import Mileage from "./ExtendableSideBar/Mileage";
import Years from "./ExtendableSideBar/Years";
import OnlineShoppingOptions from "./ExtendableSideBar/OnlineShoppingOptions";
import ExteriorColorFilter from "./ExtendableSideBar/ExteriorColorFilter";
import InteriorColorFilter from "./ExtendableSideBar/InteriorColorFilter";
import Transmission from "./ExtendableSideBar/Transmission";
import Make from "./ExtendableSideBar/Make";
import { fetchAllListings, fetchListingsPaginated } from "@/lib/api";
import { useSearchParams } from 'next/navigation';
import BodyType, { BODY_TYPES } from "./ExtendableSideBar/BodyType";
import FuelType from "./ExtendableSideBar/FuelType";
import Engine from "./ExtendableSideBar/Engine";
import HybridAndElectric from "./ExtendableSideBar/HybridAndElectric";
import NewUsedCpo from "./ExtendableSideBar/NewUsedCpo";
import Features from "./ExtendableSideBar/Features";
import NumberOfSeatsOption from "./ExtendableSideBar/NumberOfSeats";
import NumberOfDoorOption from "./ExtendableSideBar/NumberOfDoors";
import DealRatings from "./ExtendableSideBar/DealRating";
import PhotosOption from "./ExtendableSideBar/Photos";
import VehicleHistoryOption from "./ExtendableSideBar/VehicleHistory";
import VehiclesHistory2 from "./ExtendableSideBar/VehicleHistory2";
import DaysOnMarket from "./ExtendableSideBar/DaysOnMarket";
import GasMileage from "./ExtendableSideBar/GasMileage";
import NHTSAOverallSafetyRating from "./ExtendableSideBar/NHTSAOverallSafetyRating";
import PriceDropsption from "./ExtendableSideBar/PriceDrops";
import DealerRating from "./ExtendableSideBar/Dealerrating";
import SellerTypeOption from "./ExtendableSideBar/SellerType";
import { carListings } from "../../Data/CarData"; // Only used for result count

interface CarMarketplaceProps {
  initialConditions?: string[];
}

export default function CarMarketplace({ initialConditions = [] }: CarMarketplaceProps) {
  const [activeTab, setActiveTab] = useState<"license" | "make">("license");
  const [selectedMake, setSelectedMake] = useState<string>("All Makes");
  const [selectedModel, setSelectedModel] = useState<string>("All Models");
  const [selectedZipCode, setSelectedZipCode] = useState<string>("Zip Code");
  const [active, setActive] = useState<"car" | "body" | "price">("car");
  const [mileageRange, setMileageRange] = useState<[number, number] | null>(null);
  const [yearRange, setYearRange] = useState<{ min: number | null; max: number | null }>({
    min: null,
    max: null,
  });
  // with your other useState calls at the top
  const [transmissions, setTransmissions] = useState<string[]>([]);
  const [makes, setMakes] = useState<string[]>([]);
  // `availableModels` are the options shown in the Model dropdown (derived from listings)
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  // `appliedMakes` / `appliedModels` are the filters actually passed to the grid
  const [appliedMakes, setAppliedMakes] = useState<string[]>([]);
  const [appliedModels, setAppliedModels] = useState<string[]>([]);
  type ListingShort = { make?: string | null; model?: string | null };
  const [availableMakes, setAvailableMakes] = useState<string[]>([]);
  const [allListingsForFilters, setAllListingsForFilters] = useState<ListingShort[]>([]);
  const [bodyTypeCounts, setBodyTypeCounts] = useState<Record<string, number>>({});
  const [filteredCount, setFilteredCount] = useState<number | null>(null);
  const [paginationData, setPaginationData] = useState<{ currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number } | null>(null);
  const searchParams = useSearchParams();
  const handleFilteredCount = useCallback((c: number) => {
    setFilteredCount(c);
  }, []);

  const handlePaginationChange = useCallback((data: { currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number }) => {
    setPaginationData(data);
  }, []);
  const [bodyFilterOpen, setBodyFilterOpen] = useState<boolean>(false);
  const [bodyTypes, setBodyTypes] = useState<string[]>([]);
  const [engines, setEngines] = useState<string[]>([]);
  const [doors, setDoors] = useState<number[]>([]);
  const [dealRatings, setDealRatings] = useState<string[]>([]);
  const [hideNoPhotos, setHideNoPhotos] = useState(false);
  const [conditions, setConditions] = useState<string[]>(initialConditions);
  const [daysOnMarket, setDaysOnMarket] = useState<[number, number]>([0, 1000]);
  const [gasMpg, setGasMpg] = useState<[number, number]>([9, 131]);
  const [nhtsaRatings, setNhtsaRatings] = useState<string[]>([]);
  const [exteriorColors, setExteriorColors] = useState<string[]>([]);
  const [interiorColors, setInteriorColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);

  useEffect(() => {
    let mounted = true;
    async function loadFilterData() {
      try {
        // Fetch all paginated listings by iterating through all pages (same as Make.tsx)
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

        const listings = allListings as ListingShort[];
        setAllListingsForFilters(listings);

        // Filter listings by conditions if any are set
        const filteredListings = conditions.length > 0
          ? listings.filter((l: any) => {
            const listingCondition = l?.condition ? String(l.condition).toLowerCase() : '';
            return conditions.some(c => c.toLowerCase() === listingCondition);
          })
          : listings;

        const makesSet = new Set<string>();
        filteredListings.forEach((l) => {
          if (l && l.make) makesSet.add(String(l.make));
        });
        setAvailableMakes(Array.from(makesSet).sort());
        // compute body type counts
        try {
          const counts: Record<string, number> = {};
          BODY_TYPES.forEach((b) => (counts[b.label] = 0));
          filteredListings.forEach((l: any) => {
            const raw = (l.type ?? l.overview?.bodyType ?? "");
            if (!raw) return;
            const carType = String(raw).toLowerCase();
            BODY_TYPES.forEach((b) => {
              if (carType.includes(b.label.toLowerCase())) counts[b.label]++;
            });
          });
          setBodyTypeCounts(counts);
        } catch (e) {
          // ignore count errors
        }
      } catch (e) {
        console.error("Failed to load listings for filters:", e);
      }
    }
    loadFilterData();
    return () => {
      mounted = false;
    };
  }, [conditions]);
  // Read query params to pre-fill filters / open sidebar sections
  useEffect(() => {
    try {
      const param = searchParams?.get('bodyTypes');
      if (param) {
        const arr = param.split(',').map((s) => s.trim()).filter(Boolean);
        if (arr.length) setBodyTypes(arr);
      }
      const open = searchParams?.get('open');
      if (open === 'body') setBodyFilterOpen(true);
      // Read minPrice/maxPrice query params to pre-fill price filter
      const minPriceParam = searchParams?.get('minPrice');
      const maxPriceParam = searchParams?.get('maxPrice');
      const parsedMin = minPriceParam ? parseInt(minPriceParam, 10) : NaN;
      const parsedMax = maxPriceParam ? parseInt(maxPriceParam, 10) : NaN;
      if (!isNaN(parsedMin) || !isNaN(parsedMax)) {
        const minVal = !isNaN(parsedMin) ? parsedMin : 0;
        const maxVal = !isNaN(parsedMax) ? parsedMax : 200000;
        setPriceRange([minVal, maxVal]);
      }

      // Read make/model/year/condition query params and prefill filters
      const qMake = searchParams?.get('make');
      if (qMake) {
        setSelectedMake(qMake);
        // Prefill multi-select makes and also apply on initial load
        setMakes([qMake]);
        setAppliedMakes([qMake]);
      }
      const qModel = searchParams?.get('model');
      if (qModel) {
        setSelectedModel(qModel);
        // Apply model filter on initial load
        setAppliedModels([qModel]);
      }
      const qYear = searchParams?.get('year');
      if (qYear) {
        const y = parseInt(qYear, 10);
        if (!isNaN(y)) setYearRange({ min: y, max: y });
      }
      const qCondition = searchParams?.get('condition');
      if (qCondition) {
        const arr = qCondition.split(',').map((s) => s.trim()).filter(Boolean);
        if (arr.length) setConditions(arr);
      }
    } catch (e) {
      // ignore
    }
  }, [searchParams?.toString()]);

  // Compute available models whenever listings or selected make(s) change
  useEffect(() => {
    try {
      const selectedMakes = selectedMake && selectedMake !== "All Makes" ? [selectedMake] : makes.length > 0 ? makes : [];
      const modelSet = new Set<string>();

      // Filter listings by conditions if any are set
      const filteredListings = conditions.length > 0
        ? allListingsForFilters.filter((l: any) => {
          const listingCondition = l?.condition ? String(l.condition).toLowerCase() : '';
          return conditions.some(c => c.toLowerCase() === listingCondition);
        })
        : allListingsForFilters;

      if (Array.isArray(filteredListings) && filteredListings.length > 0) {
        if (selectedMakes.length > 0) {
          selectedMakes.forEach((mk) => {
            filteredListings.forEach((l: any) => {
              if (l && l.make && String(l.make).toLowerCase() === String(mk).toLowerCase() && l.model) {
                modelSet.add(String(l.model));
              }
            });
          });
        } else {
          filteredListings.forEach((l: any) => {
            if (l && l.model) modelSet.add(String(l.model));
          });
        }
      }

      setAvailableModels(Array.from(modelSet).sort());
    } catch (e) {
      // ignore
    }
  }, [allListingsForFilters, selectedMake, makes, conditions]);

  // Apply staged filters when user clicks Search
  const handleSearch = () => {
    // If the Expandable Make multi-select has values, prefer those; otherwise use the top quick-select
    const newAppliedMakes = (Array.isArray(makes) && makes.length > 0)
      ? makes
      : (selectedMake && selectedMake !== "All Makes" ? [selectedMake] : []);

    const newAppliedModels = (selectedModel && selectedModel !== "All Models") ? [selectedModel] : [];

    setAppliedMakes(newAppliedMakes);
    setAppliedModels(newAppliedModels);
  };

  // When the expandable Make multi-select calls `onChange`, it updates `makes`.
  // Apply those staged makes immediately so the grid reflects the selection
  // when the user clicks "Apply" inside the Make component.
  useEffect(() => {
    setAppliedMakes(makes);
  }, [makes]);






  return (
    <div className=" flex flex-col md:flex-row min-h-screen px-6 md:px-20 lg:px-14 xl:px-10 2xl:px-28 bg-white mt-6 lg:mt-14">
      {/* Sidebar */}
      <div className="w-full md:w-80 bg-white p-3 md:p-6 shadow-sm md:rounded-xl mb-4 md:mb-0 border-b md:border-none">
        {/* Tab Navigation */}
        {/* <div className="flex mb-6 bg-[#FCFCFC]">
          <button
            onClick={() => setActiveTab("license")}
            className={`px-4 py-2 rounded-3xl text-sm font-medium ${activeTab === "license"
              ? "bg-gray-800 text-white"
              : "bg-[#F8F8F8] text-gray-700"
              }`}
          >
            License plate/VIN
          </button>
          <button
            onClick={() => setActiveTab("make")}
            className={`px-4 py-2 rounded-3xl text-sm font-medium ${activeTab === "make"
              ? "bg-gray-800 text-white"
              : "bg-[#F8F8F8] text-gray-700"
              }`}
          >
            Make/Model
          </button>
        </div> */}
        {/* Filter Buttons */}
        {/* <div className="flex mb-6 rounded-2xl">
          <button
            className={`px-4 py-2 text-sm font-medium border-r-[1px] border-gray-200 rounded-l-lg
            ${active === "car"
                ? "bg-[#7800B0] text-white"
                : "bg-transparent text-[#626262]"
              }`}
            onClick={() => setActive("car")}
          >
            Car
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium
            ${active === "body"
                ? "bg-[#7800B0] text-white"
                : "bg-transparent text-[#626262]"
              }`}
            onClick={() => setActive("body")}
          >
            Body style
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-l-[1px] border-gray-200 rounded-r-lg
            ${active === "price"
                ? "bg-[#7800B0] text-white"
                : "bg-transparent text-[#626262]"
              }`}
            onClick={() => setActive("price")}
          >
            Price
          </button>
        </div> */}
        {/* Make Dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-black mb-2">
            Make
          </label>
          <div className="relative">
            <select
              value={selectedMake}
              onChange={(e) => {
                const v = e.target.value;
                setSelectedMake(v);
                // Don't apply filters yet — wait for Search click.
              }}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>All Makes</option>
              {availableMakes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
        {/* Model Dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-black mb-2">
            Model
          </label>
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => {
                const v = e.target.value;
                setSelectedModel(v);
                // Do not apply model filter immediately; wait for Search click.
              }}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>All Models</option>
              {/* Render model options computed in state */}
              {availableModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div>
        {/* Zip Code Dropdown */}
        {/* <div className="mb-6">
          <label className="block text-sm font-medium text-black mb-2">
            Zip Code
          </label>
          <div className="relative">
            <select
              value={selectedZipCode}
              onChange={(e) => setSelectedZipCode(e.target.value)}
              className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option>Zip Code</option>
              <option>07094</option>
              <option>07030</option>
              <option>07302</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          </div>
        </div> */}
        {/* Search Button */}
        <button onClick={handleSearch} className="w-full bg-[#7800B0] text-white py-3 rounded-3xl font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors mb-6">
          Search
        </button>
        {/* Expandable Sections */}
        <div className="space-y-4">
          <PriceAndPayment value={priceRange} onChange={setPriceRange} />
          <Mileage value={mileageRange} onChange={setMileageRange} />
          <Years
            minYear={yearRange.min}
            maxYear={yearRange.max}
            onChange={setYearRange}
          />
          <Make value={makes} onChange={setMakes} conditions={conditions} />
          <BodyType value={bodyTypes} onChange={setBodyTypes} counts={bodyTypeCounts} initialOpen={bodyFilterOpen} conditions={conditions} />
          {/* <PhotosOption value={hideNoPhotos} onChange={setHideNoPhotos} /> */}
          {/* <DaysOnMarket value={daysOnMarket} onChange={setDaysOnMarket} /> */}
          <Engine value={engines} onChange={setEngines} conditions={conditions} />

          {/* <LocationAndDelivery />


          <OnlineShoppingOptions />
          <ExteriorColorFilter value={exteriorColors} onChange={setExteriorColors} />
          <InteriorColorFilter value={interiorColors} onChange={setInteriorColors} />
          <Transmission value={transmissions} onChange={setTransmissions} />

          <FuelType />
          
          <HybridAndElectric />
          <NewUsedCpo />
          <Features />
          <NumberOfSeatsOption />
          <NumberOfDoorOption value={doors} onChange={setDoors} />
          <DealRatings value={dealRatings} onChange={setDealRatings} />

          <VehicleHistoryOption />
          <VehiclesHistory2 />

          <GasMileage value={gasMpg} onChange={setGasMpg} />
          <NHTSAOverallSafetyRating onChange={setNhtsaRatings} />
          <PriceDropsption />
          <DealerRating />
          <SellerTypeOption /> */}
        </div>
      </div>
      {/* Main Content */}
      <div className="flex-1 p-2 md:p-6 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 md:mb-6 gap-2">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1 md:mb-2">
              A trusted marketplace for quality vehicles.
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-gray-600 text-sm md:text-base">
              <span>
                {paginationData ? (
                  `${paginationData.startIndex} - ${paginationData.endIndex} of ${paginationData.totalCount.toLocaleString()} Results`
                ) : (
                  `${filteredCount !== null ? filteredCount : ((allListingsForFilters && allListingsForFilters.length > 0) ? allListingsForFilters.length : carListings.length)} results`
                )}
              </span>
              <div className="flex items-center gap-1">
                <MapPinIcon className="h-4 w-4 text-[#7800B0]" />
                <span className="text-[#7800B0] font-medium">Secaucus, NJ</span>
                {/* keep nhtsaRatings referenced to avoid unused-var lint */}
                <span className="hidden">{nhtsaRatings.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Car Listings Grid */}
        <CarCardGrid
          priceRange={priceRange}
          mileageRange={mileageRange}
          makes={appliedMakes}
          yearRange={yearRange}
          models={appliedModels}
          conditions={conditions}
          photosOnly={hideNoPhotos}
          daysOnMarket={daysOnMarket}
          engines={engines}
          bodyTypes={bodyTypes}
          onFilteredCount={handleFilteredCount}
          onPaginationChange={handlePaginationChange}
        />


      </div>
    </div>
  );
}
