"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { MapPinIcon, XMarkIcon, MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import CarCardGrid from "@/app/LeaseDeals/components/CarCards/CarCardsLease"; // <-- lease-specific card grid

import LocationFilter from "@/app/AllCars/components/ExtendableSideBar/LocationFilter";
import PriceAndPayment from "@/app/AllCars/components/ExtendableSideBar/PriceAndPayment";
import Mileage from "@/app/AllCars/components/ExtendableSideBar/Mileage";
import Years from "@/app/AllCars/components/ExtendableSideBar/Years";
import OnlineShoppingOptions from "@/app/AllCars/components/ExtendableSideBar/OnlineShoppingOptions";
import ExteriorColorFilter from "@/app/AllCars/components/ExtendableSideBar/ExteriorColorFilter";
import InteriorColorFilter from "@/app/AllCars/components/ExtendableSideBar/InteriorColorFilter";
import Transmission from "@/app/AllCars/components/ExtendableSideBar/Transmission";
import Make from "@/app/AllCars/components/ExtendableSideBar/Make";
import { fetchLeaseFilterOptions } from "@/lib/api";
import BodyType, { BODY_TYPES } from "@/app/AllCars/components/ExtendableSideBar/BodyType";
import FuelType from "@/app/AllCars/components/ExtendableSideBar/FuelType";
import Engine from "@/app/AllCars/components/ExtendableSideBar/Engine";
import HybridAndElectric from "@/app/AllCars/components/ExtendableSideBar/HybridAndElectric";
import NewUsedCpo from "@/app/AllCars/components/ExtendableSideBar/NewUsedCpo";
import Features from "@/app/AllCars/components/ExtendableSideBar/Features";
import NumberOfSeatsOption from "@/app/AllCars/components/ExtendableSideBar/NumberOfSeats";
import NumberOfDoorOption from "@/app/AllCars/components/ExtendableSideBar/NumberOfDoors";
import DealRatings from "@/app/AllCars/components/ExtendableSideBar/DealRating";
import PhotosOption from "@/app/AllCars/components/ExtendableSideBar/Photos";
import VehicleHistoryOption from "@/app/AllCars/components/ExtendableSideBar/VehicleHistory";
import VehiclesHistory2 from "@/app/AllCars/components/ExtendableSideBar/VehicleHistory2";
import DaysOnMarket from "@/app/AllCars/components/ExtendableSideBar/DaysOnMarket";
import GasMileage from "@/app/AllCars/components/ExtendableSideBar/GasMileage";
import NHTSAOverallSafetyRating from "@/app/AllCars/components/ExtendableSideBar/NHTSAOverallSafetyRating";
import PriceDropsption from "@/app/AllCars/components/ExtendableSideBar/PriceDrops";
import DealerRating from "@/app/AllCars/components/ExtendableSideBar/Dealerrating";
import SellerTypeOption from "@/app/AllCars/components/ExtendableSideBar/SellerType";
import { carListings } from "@/app/Data/CarData"; // Only used for result count

interface CarMarketplaceProps {
    initialConditions?: string[];
    searchString?: string;
}

const ALL_MAKES = 'All Makes';
const ALL_MODELS = 'All Models';

export default function CarMarketplace({ initialConditions = [], searchString }: CarMarketplaceProps) {
    // Parse incoming `searchString` synchronously so initial state reflects filters immediately
    const searchParams = typeof searchString === 'string' ? new URLSearchParams(searchString) : new URLSearchParams();
    const router = useRouter();
    const clientSearchParams = useSearchParams();

    // Extract page from URL query params
    const _page = clientSearchParams?.get('page');
    const initialPage = _page ? parseInt(_page, 10) : 1;

    const parseIntOrNaN = (s: string | null) => (s ? parseInt(s, 10) : NaN);

    // price
    const _minPrice = parseIntOrNaN(searchParams.get('minPrice'));
    const _maxPrice = parseIntOrNaN(searchParams.get('maxPrice'));
    const initPriceRange: [number, number] = (!isNaN(_minPrice) || !isNaN(_maxPrice))
        ? [!isNaN(_minPrice) ? _minPrice : 0, !isNaN(_maxPrice) ? _maxPrice : 200000]
        : [0, 200000];

    // mileage
    const _minMileage = parseIntOrNaN(searchParams.get('minMileage'));
    const _maxMileage = parseIntOrNaN(searchParams.get('maxMileage'));
    const initMileageRange: [number, number] | null = (!isNaN(_minMileage) || !isNaN(_maxMileage))
        ? [!isNaN(_minMileage) ? _minMileage : 0, !isNaN(_maxMileage) ? _maxMileage : 1000000]
        : null;

    const _maxDueAtSigning = parseIntOrNaN(searchParams.get('maxDueAtSigning'));
    const initMaxDueAtSigning = !isNaN(_maxDueAtSigning) ? _maxDueAtSigning : null;
    const _mileagePerYear = parseIntOrNaN(searchParams.get('mileagePerYear'));
    const initMileagePerYear = !isNaN(_mileagePerYear) ? _mileagePerYear : null;
    const _maxMileagePerYear = parseIntOrNaN(searchParams.get('maxMileagePerYear'));
    const initMaxMileagePerYear = !isNaN(_maxMileagePerYear) ? _maxMileagePerYear : null;
    const _minLeaseTermMonths = parseIntOrNaN(searchParams.get('minLeaseTermMonths'));
    const initMinLeaseTermMonths = !isNaN(_minLeaseTermMonths) ? _minLeaseTermMonths : null;

    // year
    const _minYear = parseIntOrNaN(searchParams.get('minYear'));
    const _maxYear = parseIntOrNaN(searchParams.get('maxYear'));
    const initYearRange = (!isNaN(_minYear) || !isNaN(_maxYear))
        ? { min: !isNaN(_minYear) ? _minYear : null, max: !isNaN(_maxYear) ? _maxYear : null }
        : (() => { const y = parseIntOrNaN(searchParams.get('year')); return !isNaN(y) ? { min: y, max: y } : { min: null, max: null }; })();

    // makes / models
    const _qMakes = searchParams.get('makes');
    const _qMake = searchParams.get('make');
    const initMakesArr = _qMakes ? _qMakes.split(',').map(s => s.trim()).filter(Boolean) : _qMake ? [_qMake] : [];
    const initAppliedMakesArr = initMakesArr.length ? initMakesArr : [];
    const initSelectedMake = initMakesArr.length === 1 ? initMakesArr[0] : (_qMake || ALL_MAKES);

    const _qModels = searchParams.get('models') || searchParams.get('model');
    const initModelsArr = _qModels ? _qModels.split(',').map(s => s.trim()).filter(Boolean) : [];
    const initAppliedModelsArr = initModelsArr.length ? initModelsArr : [];
    const initSelectedModel = initModelsArr.length === 1 ? initModelsArr[0] : ALL_MODELS;

    // conditions, engines, cylinders, bodyTypes, open flag
    const _qCondition = searchParams.get('condition');
    const initConditionsArr = _qCondition ? _qCondition.split(',').map(s => s.trim()).filter(Boolean) : initialConditions;

    const _qEngines = searchParams.get('engines') || searchParams.get('engine');
    const initEnginesArr = _qEngines ? _qEngines.split(',').map(s => s.trim()).filter(Boolean) : [];
    const _qCyl = searchParams.get('cylinders');
    if (_qCyl && initEnginesArr.length === 0) {
        const n = parseInt(_qCyl, 10);
        if (!isNaN(n)) initEnginesArr.push(`${n} Cylinder`);
    }

    const _qBodyTypes = searchParams.get('bodyTypes');
    const initBodyTypesArr = _qBodyTypes ? _qBodyTypes.split(',').map(s => s.trim()).filter(Boolean) : [];
    const initBodyFilterOpen = searchParams.get('open') === 'body';

    const [activeTab, setActiveTab] = useState<"license" | "make">("license");
    const [selectedMake, setSelectedMake] = useState<string>(initSelectedMake);
    const [selectedModel, setSelectedModel] = useState<string>(initSelectedModel);
    const [selectedZipCode, setSelectedZipCode] = useState<string>("Zip Code");
    const [active, setActive] = useState<"car" | "body" | "price">("car");
    const [mileageRange, setMileageRange] = useState<[number, number] | null>(initMileageRange);
    const [yearRange, setYearRange] = useState<{ min: number | null; max: number | null }>(initYearRange);
    const [currentPage, setCurrentPage] = useState<number>(initialPage);
    // with your other useState calls at the top
    const [transmissions, setTransmissions] = useState<string[]>([]);
    const [makes, setMakes] = useState<string[]>(initMakesArr);
    // `availableModels` are the options shown in the Model dropdown (derived from listings)
    const [availableModels, setAvailableModels] = useState<string[]>([]);
    // `appliedMakes` / `appliedModels` are the filters actually passed to the grid
    const [appliedMakes, setAppliedMakes] = useState<string[]>(initAppliedMakesArr);
    const [appliedModels, setAppliedModels] = useState<string[]>(initAppliedModelsArr);
    // store make options as objects with label/count so the Expandable Make can show counts
    const [availableMakesOptions, setAvailableMakesOptions] = useState<{ label: string; count: number }[]>([]);
    const [allListingsForFilters, setAllListingsForFilters] = useState<Record<string, string[]>>({});
    const [bodyTypeCounts, setBodyTypeCounts] = useState<Record<string, number>>({});
    const [filteredCount, setFilteredCount] = useState<number | null>(null);
    const [paginationData, setPaginationData] = useState<{ currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number } | null>(null);
    // Filter dropdown state
    const [filterDropdownOpen, setFilterDropdownOpen] = useState<boolean>(false);
    const [selectedSort, setSelectedSort] = useState<string>('Lowest price');

    // `searchParams` already parsed above for initial state
    const handleFilteredCount = useCallback((c: number) => {
        setFilteredCount(c);
    }, []);

    const headingRef = useRef<HTMLDivElement>(null);

    const handlePaginationChange = useCallback((data: { currentPage: number; itemsPerPage: number; totalCount: number; startIndex: number; endIndex: number }) => {
        setPaginationData(data);
        // Scroll to heading section when pagination changes
        if (headingRef.current) {
            headingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    // Sync currentPage with URL changes (handle browser back/forward buttons)
    useEffect(() => {
        const urlPage = clientSearchParams?.get('page');
        const pageFromUrl = urlPage ? parseInt(urlPage, 10) : 1;

        // Only update if the URL page differs from current state
        if (pageFromUrl !== currentPage) {
            setCurrentPage(pageFromUrl);
        }
    }, [clientSearchParams]);

    // Handler for page changes - updates URL to maintain browser history
    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(page);

        // Build new URL with page parameter
        const params = new URLSearchParams(clientSearchParams?.toString() || '');
        params.set('page', String(page));

        // Push to router to update URL and create history entry
        router.push(`?${params.toString()}`, { scroll: false });
    }, [clientSearchParams, router]);
    const [bodyFilterOpen, setBodyFilterOpen] = useState<boolean>(initBodyFilterOpen);
    const [bodyTypes, setBodyTypes] = useState<string[]>(initBodyTypesArr);
    const [engines, setEngines] = useState<string[]>(initEnginesArr);
    const [doors, setDoors] = useState<number[]>([]);
    const [dealRatings, setDealRatings] = useState<string[]>([]);
    const [hideNoPhotos, setHideNoPhotos] = useState(false);
    const [conditions, setConditions] = useState<string[]>(initConditionsArr);
    const [daysOnMarket, setDaysOnMarket] = useState<[number, number]>([0, 1000]);
    const [gasMpg, setGasMpg] = useState<[number, number]>([9, 131]);
    const [nhtsaRatings, setNhtsaRatings] = useState<string[]>([]);
    const [exteriorColors, setExteriorColors] = useState<string[]>([]);
    const [interiorColors, setInteriorColors] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState<[number, number]>(initPriceRange);
    // Location filter state (applied)
    const [appliedZip, setAppliedZip] = useState<string | null>(null);
    const [appliedRadius, setAppliedRadius] = useState<number | 'nationwide' | null>(null);
    const [appliedLocationCoords, setAppliedLocationCoords] = useState<{ latitude: number; longitude: number; radiusMiles: number } | null>(null);
    // UI for fetching & displaying user's location
    const [userLocationLabel, setUserLocationLabel] = useState<string | null>(null);
    const [userLocationCity, setUserLocationCity] = useState<string | null>(null);
    const [gettingLocation, setGettingLocation] = useState<boolean>(false);

    useEffect(() => {
        let mounted = true;
        async function loadFilterData() {
            try {
                // Fetch filter options from the lease-specific endpoint
                const filterOptions = await fetchLeaseFilterOptions();

                if (!mounted) return;

                // Update available makes (label + count) for lease listings.
                // If API returns `makes`, use it; otherwise derive from `modelsByMake`.
                const makesFromApi = (filterOptions.makes || []).filter((m: any) => m && m.value).map((m: any) => ({ label: String(m.value), count: Number(m.count || 0) }));
                if (makesFromApi.length > 0) {
                    setAvailableMakesOptions(makesFromApi.sort((a: any, b: any) => a.label.localeCompare(b.label)));
                } else if (filterOptions.modelsByMake && Object.keys(filterOptions.modelsByMake).length > 0) {
                    // Derive makes from modelsByMake keys
                    const derived = Object.entries(filterOptions.modelsByMake).map(([label, models]: any) => ({ label: String(label), count: Array.isArray(models) ? models.length : 0 }));
                    setAvailableMakesOptions(derived.sort((a, b) => a.label.localeCompare(b.label)));
                } else {
                    setAvailableMakesOptions([]);
                }

                // Update body type counts (keep behavior consistent but leases may not have body types)
                const counts: Record<string, number> = {};
                BODY_TYPES.forEach((b) => (counts[b.label] = 0));

                (filterOptions.bodyTypes || []).forEach((bt: any) => {
                    const rawType = String(bt.value || '').toLowerCase();
                    BODY_TYPES.forEach((b) => {
                        if (rawType.includes(b.label.toLowerCase())) {
                            counts[b.label] += bt.count || 0;
                        }
                    });
                });

                setBodyTypeCounts(counts);

                // Store models grouped by make for later use
                setAllListingsForFilters(filterOptions.modelsByMake || {});
            } catch (e) {
                console.error("Failed to load filter options:", e);
            }
        }
        loadFilterData();
        return () => {
            mounted = false;
        };
    }, [conditions]);

    // Helper: fetch coordinates for a ZIP using Nominatim (USA-specific)
    async function fetchCoordinatesFromZip(zipCode: string) {
        if (!zipCode) return null;
        try {
            // Search with USA/United States specified to prioritize US locations
            const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(zipCode)}, USA&format=json&limit=5&countrycodes=us`, {
                headers: { 'User-Agent': 'CarDealMarketplace/1.0' },
            });
            if (!res.ok) return null;
            const data = await res.json();

            if (data && data.length > 0) {
                // Find the first result that's actually in the USA
                for (const result of data) {
                    // Check if the result's address contains USA indicators
                    const addressClass = result.address?.country || '';
                    if (addressClass.toLowerCase().includes('united states') || addressClass.toLowerCase().includes('usa')) {
                        return { latitude: parseFloat(result.lat), longitude: parseFloat(result.lon) };
                    }
                }

                // If no explicit USA match, use the first result (countrycodes=us should filter it)
                if (data.length > 0) {
                    return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) };
                }
            }
            return null;
        } catch (e) {
            console.error('geocode error', e);
            return null;
        }
    }

    // Read query params to pre-fill filters / open sidebar sections
    useEffect(() => {
        try {
            // Debug: show incoming serialized search params
            try { console.debug('[LeaseCarsListing] searchString:', searchString, '->', Object.fromEntries(searchParams.entries())); } catch (e) { /* ignore */ }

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
                console.debug('[LeaseCarsListing] applying priceRange from query:', minVal, maxVal);
                setPriceRange([minVal, maxVal]);
            }

            // Read minMileage/maxMileage query params to pre-fill mileage filter
            const minMileageParam = searchParams?.get('minMileage');
            const maxMileageParam = searchParams?.get('maxMileage');
            const parsedMinMileage = minMileageParam ? parseInt(minMileageParam, 10) : NaN;
            const parsedMaxMileage = maxMileageParam ? parseInt(maxMileageParam, 10) : NaN;
            if (!isNaN(parsedMinMileage) || !isNaN(parsedMaxMileage)) {
                const minM = !isNaN(parsedMinMileage) ? parsedMinMileage : 0;
                const maxM = !isNaN(parsedMaxMileage) ? parsedMaxMileage : 1000000;
                console.debug('[LeaseCarsListing] applying mileageRange from query:', minM, maxM);
                setMileageRange([minM, maxM]);
            }

            // Read make/model/year/condition query params and prefill filters
            const qMakes = searchParams?.get('makes');
            const qMake = searchParams?.get('make');
            const queryMakes = qMakes ? qMakes.split(',').map((s) => s.trim()).filter(Boolean) : qMake ? [qMake] : [];
            if (queryMakes.length > 0) {
                setSelectedMake(queryMakes.length === 1 ? queryMakes[0] : ALL_MAKES);
                // Prefill multi-select makes and also apply on initial load
                setMakes(queryMakes);
                setAppliedMakes(queryMakes);
            } else {
                setSelectedMake(ALL_MAKES);
                setMakes([]);
                setAppliedMakes([]);
            }
            const qModels = searchParams?.get('models') || searchParams?.get('model');
            const queryModels = qModels ? qModels.split(',').map((s) => s.trim()).filter(Boolean) : [];
            if (queryModels.length > 0) {
                setSelectedModel(queryModels.length === 1 ? queryModels[0] : ALL_MODELS);
                // Apply model filter on initial load
                setAppliedModels(queryModels);
            } else {
                setSelectedModel(ALL_MODELS);
                setAppliedModels([]);
            }
            // Support minYear/maxYear OR single year param
            const minYearParam = searchParams?.get('minYear');
            const maxYearParam = searchParams?.get('maxYear');
            const parsedMinYear = minYearParam ? parseInt(minYearParam, 10) : NaN;
            const parsedMaxYear = maxYearParam ? parseInt(maxYearParam, 10) : NaN;
            if (!isNaN(parsedMinYear) || !isNaN(parsedMaxYear)) {
                const minY = !isNaN(parsedMinYear) ? parsedMinYear : null;
                const maxY = !isNaN(parsedMaxYear) ? parsedMaxYear : null;
                console.debug('[LeaseCarsListing] applying yearRange from query:', minY, maxY);
                setYearRange({ min: minY, max: maxY });
            } else {
                const qYear = searchParams?.get('year');
                if (qYear) {
                    const y = parseInt(qYear, 10);
                    if (!isNaN(y)) setYearRange({ min: y, max: y });
                }
            }
            const qCondition = searchParams?.get('condition');
            if (qCondition) {
                const arr = qCondition.split(',').map((s) => s.trim()).filter(Boolean);
                if (arr.length) {
                    console.debug('[LeaseCarsListing] applying condition(s) from query:', arr);
                    setConditions(arr);
                }
            }

            // Support engines (comma-separated) or single engine
            const qEngines = searchParams?.get('engines') || searchParams?.get('engine');
            if (qEngines) {
                const arr = qEngines.split(',').map((s) => s.trim()).filter(Boolean);
                if (arr.length) {
                    console.debug('[LeaseCarsListing] applying engines from query:', arr);
                    setEngines(arr);
                }
            }

            // Support numeric cylinders -> map to engine label like "4 Cylinder"
            const qCylinders = searchParams?.get('cylinders');
            if (qCylinders) {
                const n = parseInt(qCylinders, 10);
                if (!isNaN(n)) {
                    console.debug('[LeaseCarsListing] applying cylinders from query:', n);
                    setEngines([`${n} Cylinder`]);
                }
            }
        } catch (e) {
            // ignore
        }
    }, [searchString]);

    const handleMakeSelectChange = (value: string) => {
        setSelectedMake(value);
        setSelectedModel(ALL_MODELS);
        // The quick make dropdown should replace any previous expandable Make selections.
        setMakes([]);
    };

    const handleModelSelectChange = (value: string) => {
        setSelectedModel(value);
    };

    // Compute available models whenever selected make(s) change
    useEffect(() => {
        try {
            const selectedMakes = selectedMake && selectedMake !== ALL_MAKES ? [selectedMake] : makes.length > 0 ? makes : [];
            const modelSet = new Set<string>();

            if (Object.keys(allListingsForFilters).length > 0) {
                if (selectedMakes.length > 0) {
                    selectedMakes.forEach((mk) => {
                        const modelsForMake = allListingsForFilters[mk] || [];
                        modelsForMake.forEach(model => modelSet.add(model));
                    });
                } else {
                    // No specific make selected, show all models from all makes
                    Object.values(allListingsForFilters).forEach((models) => {
                        models.forEach(model => modelSet.add(model));
                    });
                }
            }

            setAvailableModels(Array.from(modelSet).sort());
        } catch (e) {
            // ignore
        }
    }, [allListingsForFilters, selectedMake, makes]);

    // Apply staged filters when user clicks Search
    const handleSearch = () => {
        // If the Expandable Make multi-select has values, prefer those; otherwise use the top quick-select
        const newAppliedMakes = (Array.isArray(makes) && makes.length > 0)
            ? makes
            : (selectedMake && selectedMake !== ALL_MAKES ? [selectedMake] : []);

        const newAppliedModels = (selectedModel && selectedModel !== ALL_MODELS) ? [selectedModel] : [];

        setAppliedMakes(newAppliedMakes);
        setAppliedModels(newAppliedModels);

        // Reset page to 1 when filters change
        setCurrentPage(1);

        // Update URL to reset page parameter
        const params = new URLSearchParams(clientSearchParams?.toString() || '');
        params.delete('page'); // Remove page param to default back to 1
        params.delete('make');
        params.delete('makes');
        params.delete('model');
        params.delete('models');
        if (newAppliedMakes.length === 1) params.set('make', newAppliedMakes[0]);
        if (newAppliedMakes.length > 1) params.set('makes', newAppliedMakes.join(','));
        if (newAppliedModels.length === 1) params.set('model', newAppliedModels[0]);
        if (newAppliedModels.length > 1) params.set('models', newAppliedModels.join(','));

        const query = params.toString();
        router.push(query ? `?${query}` : '/LeaseDeals', { scroll: false });
    };

    // Apply location filter: geocode zip and store coords (or clear for nationwide)
    const handleLocationApply = async (zip: string, radius: number | 'nationwide') => {
        // If only nationwide selected with no ZIP input, clear filters and show all US listings
        if (!zip && radius === 'nationwide') {
            setAppliedZip(null);
            setAppliedRadius(null);
            setAppliedLocationCoords(null);
            setUserLocationLabel(null);
            setUserLocationCity(null);
            setCurrentPage(1);
            const params = new URLSearchParams(clientSearchParams?.toString() || '');
            params.delete('page');
            router.push(`?${params.toString()}`, { scroll: false });
            handleSearch();
            return;
        }

        // If nationwide is selected, validate that ZIP is in USA
        if (radius === 'nationwide' && zip) {
            setGettingLocation(true);
            try {
                const coords = await fetchCoordinatesFromZip(zip);
                if (!coords) {
                    // Invalid ZIP - clear location filters
                    setAppliedZip(null);
                    setAppliedRadius(null);
                    setAppliedLocationCoords(null);
                    setUserLocationLabel(null);
                    setUserLocationCity(null);
                    handleSearch();
                    setGettingLocation(false);
                    return;
                }

                // Verify it's a US location by reverse geocoding
                const geo = await reverseGeocode(coords.latitude, coords.longitude);

                // Check if country is USA - allow various formats (United States, USA, etc.)
                const countryLower = geo?.country?.toLowerCase() || '';
                const isUSA = countryLower.includes('united states') ||
                    countryLower.includes('usa') ||
                    countryLower === 'us';

                // Also validate ZIP format as backup (US ZIP = 5 digits)
                const zipFormatValid = geo?.postcode && /^\d{5}(-\d{4})?$/.test(geo.postcode);

                if (!isUSA && !zipFormatValid) {
                    // Non-US location - clear location filters
                    setAppliedZip(null);
                    setAppliedRadius(null);
                    setAppliedLocationCoords(null);
                    setUserLocationLabel(null);
                    setUserLocationCity(null);
                    handleSearch();
                    setGettingLocation(false);
                    return;
                }

                // Valid US ZIP - clear location coords for nationwide search (no distance-based filtering)
                setAppliedZip(null);
                setAppliedRadius(null);
                setAppliedLocationCoords(null);
                setUserLocationLabel(`${zip} - Nationwide`);
                setUserLocationCity(zip);
                handleSearch();
            } catch (e) {
                console.error('Error validating nationwide ZIP', e);
                // On error, clear location filters
                setAppliedZip(null);
                setAppliedRadius(null);
                setAppliedLocationCoords(null);
                setUserLocationLabel(null);
                setUserLocationCity(null);
                handleSearch();
            } finally {
                setGettingLocation(false);
            }
            return;
        }

        // Regular distance-based filter (10, 25, 50, 100 miles)
        setAppliedZip(zip || null);
        setAppliedRadius(radius ?? null);

        // Regular distance-based filter (10, 25, 50, 100 miles)
        setGettingLocation(true);
        try {
            const coords = await fetchCoordinatesFromZip(zip);
            if (!coords) {
                alert('Could not find coordinates for the provided ZIP code.');
                return;
            }

            // Verify it's a US location by reverse geocoding BEFORE applying filter
            const geo = await reverseGeocode(coords.latitude, coords.longitude);

            // Check if country is USA - allow various formats (United States, USA, etc.)
            const countryLower = geo?.country?.toLowerCase() || '';
            const isUSA = countryLower.includes('united states') ||
                countryLower.includes('usa') ||
                countryLower === 'us';

            // Also validate ZIP format as backup (US ZIP = 5 digits)
            const zipFormatValid = geo?.postcode && /^\d{5}(-\d{4})?$/.test(geo.postcode);

            if (!isUSA && !zipFormatValid) {
                // Non-US location - reject and clear filter
                alert('Please enter a valid US ZIP code. This location appears to be outside the United States.');
                setAppliedZip(null);
                setAppliedRadius(null);
                setAppliedLocationCoords(null);
                setUserLocationLabel(null);
                setUserLocationCity(null);
                setGettingLocation(false);
                setGettingLocation(false);
                return;
            }

            setAppliedLocationCoords({ latitude: coords.latitude, longitude: coords.longitude, radiusMiles: Number(radius) });

            // Attempt to get a human-friendly label from the coordinates
            let label: string | null = null;
            if (geo) {
                const parts: string[] = [];
                if (geo.house_number && geo.road) parts.push(`${geo.house_number} ${geo.road}`);
                else if (geo.road) parts.push(geo.road);
                if (geo.neighbourhood) parts.push(geo.neighbourhood);
                else if (geo.suburb) parts.push(geo.suburb);
                const locality = geo.city ?? geo.town ?? geo.village ?? geo.county ?? null;
                if (locality) parts.push(locality);
                if (geo.state) parts.push(geo.state);
                label = parts.filter(Boolean).join(', ');
                if (geo.postcode) label = `${label} (${geo.postcode})`;
                const city = locality || null;
                setUserLocationCity(city);
            }
            if (!label) label = zip;
            setUserLocationLabel(label);

            // trigger search to include location filter
            handleSearch();
        } catch (e) {
            console.error('Error applying location from ZIP', e);
            alert('Unable to apply location from the provided ZIP code.');
        } finally {
            setGettingLocation(false);
        }
    };

    const handleLocationCancel = () => {
        // revert any pending UI changes (handled in LocationFilter itself) — no-op here
    };

    // Reverse-geocode coordinates to get detailed address components via Nominatim
    async function reverseGeocode(lat: number, lon: number): Promise<{
        postcode?: string | null;
        house_number?: string | null;
        road?: string | null;
        neighbourhood?: string | null;
        suburb?: string | null;
        city?: string | null;
        town?: string | null;
        village?: string | null;
        county?: string | null;
        state?: string | null;
        country?: string | null;
    } | null> {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=json&addressdetails=1`, {
                headers: { 'User-Agent': 'CarDealMarketplace/1.0' },
            });
            if (!res.ok) return null;
            const data = await res.json();
            const addr = data?.address || {};
            return {
                postcode: addr.postcode ?? null,
                house_number: addr.house_number ?? null,
                road: addr.road ?? addr.pedestrian ?? addr.footway ?? null,
                neighbourhood: addr.neighbourhood ?? null,
                suburb: addr.suburb ?? null,
                city: addr.city ?? null,
                town: addr.town ?? null,
                village: addr.village ?? null,
                county: addr.county ?? null,
                state: addr.state ?? addr.region ?? null,
                country: addr.country ?? null,
            };
        } catch (e) {
            console.error('reverse geocode error', e);
            return null;
        }
    }

    // Promise wrapper for navigator.geolocation
    function getCurrentPositionPromise(): Promise<GeolocationPosition> {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) return reject(new Error('Geolocation not supported'));
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false });
        });
    }

    // Handler invoked when user clicks "Get my location"
    const handleGetMyLocation = async () => {
        setGettingLocation(true);
        try {
            const pos = await getCurrentPositionPromise();
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;

            const geo = await reverseGeocode(lat, lon);

            const parts: string[] = [];
            if (geo?.house_number && geo?.road) parts.push(`${geo.house_number} ${geo.road}`);
            else if (geo?.road) parts.push(geo.road);
            if (geo?.neighbourhood) parts.push(geo.neighbourhood);
            else if (geo?.suburb) parts.push(geo.suburb);
            const locality = geo?.city ?? geo?.town ?? geo?.village ?? geo?.county;
            if (locality) parts.push(locality);
            if (geo?.state) parts.push(geo.state);

            const locationLabel = parts.filter(Boolean).join(', ');
            const zipCode = geo?.postcode || null;

            if (!zipCode) {
                alert('Could not detect ZIP code from your location. Please enter manually in the Location filter.');
                setGettingLocation(false);
                return;
            }

            const US_ZIP_REGEX = /^\d{5}(-\d{4})?$/;
            if (!US_ZIP_REGEX.test(zipCode)) {
                alert('Your location appears to be outside the United States. Please enter a US ZIP code manually.');
                setGettingLocation(false);
                return;
            }

            setUserLocationLabel(`${locationLabel} (${zipCode})`);
            setUserLocationCity(locality || zipCode);
            setAppliedZip(zipCode);
            setAppliedRadius(50);
            setAppliedLocationCoords({ latitude: lat, longitude: lon, radiusMiles: 50 });

            handleSearch();
        } catch (err) {
            console.error('Could not get location', err);
            alert('Unable to get your location. Please allow location access or enter a ZIP code manually.');
        } finally {
            setGettingLocation(false);
        }
    };

    // Clear any applied user location and reset UI
    const handleClearUserLocation = () => {
        setAppliedZip(null);
        setAppliedRadius(null);
        setAppliedLocationCoords(null);
        setUserLocationLabel(null);
        setUserLocationCity(null);
        setCurrentPage(1);

        const params = new URLSearchParams(clientSearchParams?.toString() || '');
        params.delete('page');
        router.push(`?${params.toString()}`, { scroll: false });

        handleSearch();
    };

    // When the expandable Make multi-select calls `onChange`, it updates `makes`.
    // Apply those staged makes immediately so the grid reflects the selection
    // when the user clicks "Apply" inside the Make component.
    useEffect(() => {
        setAppliedMakes(makes);
    }, [makes]);

    // Filter panel state for mobile
    const [filterPanelOpen, setFilterPanelOpen] = useState<boolean>(false);
    const [filterPanelVisible, setFilterPanelVisible] = useState<boolean>(false); // controls mounting for animation
    const [isFilterPanelClosing, setIsFilterPanelClosing] = useState<boolean>(false);
    const FILTER_PANEL_ANIM_MS = 500; // animation duration in ms

    const openFilterPanel = () => {
        setIsFilterPanelClosing(false);
        setFilterPanelVisible(true);
        setTimeout(() => setFilterPanelOpen(true), 10);
    };

    const closeFilterPanel = () => {
        setIsFilterPanelClosing(true);
        setTimeout(() => {
            setFilterPanelVisible(false);
            setIsFilterPanelClosing(false);
            setFilterPanelOpen(false);
        }, FILTER_PANEL_ANIM_MS);
    };

    return (
        <div className="max-w-7xl min-[1550px]:max-w-[1600px] mx-auto flex flex-col md:flex-row min-h-screen items-start bg-white mt-6 lg:mt-14">
            {/* Sidebar removed — replaced by slide-in filter panel toggled via button */}

            {/* Main Content */}
            <div className="flex-1 p-2 md:p-6 w-full">
                {/* Header */}
                <div ref={headingRef} className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-4 md:mb-6 gap-4 lg:gap-2">
                    <div className="order-first lg:order-none flex items-center gap-4">
                        {/* Demo-style filter button on the left */}
                        <div className="mb-0">
                            <button onClick={() => openFilterPanel()} className="flex items-center gap-2 text-[#7800B0] font-semibold text-xl cursor-pointer">
                                <div className="relative w-7 h-7">
                                    <Image src="/PreNegociatedDeals/mage_filter-fill.png" alt="Filter" fill className="object-contain" />
                                </div>
                                Filter
                            </button>
                        </div>
                        {/* <div className="flex flex-wrap items-center gap-2 text-gray-600 text-sm md:text-base">
                            <span>
                                {paginationData ? (
                                    `${paginationData.startIndex} - ${paginationData.endIndex} of ${paginationData.totalCount.toLocaleString()} Results`
                                ) : (
                                    `${filteredCount !== null ? filteredCount : carListings.length} results`
                                )}
                            </span>
                            <div className="flex items-center gap-1">
                                <MapPinIcon className="h-4 w-4 text-[#7800B0]" />
                                {gettingLocation ? (
                                    <span className="text-[#7800B0] font-medium">Getting location...</span>
                                ) : userLocationCity ? (
                                    <div className="flex items-center gap-2">
                                        <span className="text-[#7800B0] font-medium" title={userLocationLabel || userLocationCity}>{userLocationCity}</span>
                                        <XMarkIcon onClick={handleClearUserLocation} className="h-4 w-4 text-[#7800B0] cursor-pointer" />
                                    </div>
                                ) : (
                                    <button onClick={handleGetMyLocation} className="text-[#7800B0] font-medium hover:underline focus:outline-none">
                                        Get my location
                                    </button>
                                )}
                                <span className="hidden">{nhtsaRatings.length}</span>
                            </div>
                        </div> */}
                    </div>

                    {/* Filter and Sort Buttons - Bottom on mobile, right side on lg+ */}
                    <div className="flex flex-col sm:flex-row items-stretch gap-2 mt-4 lg:mt-0 order-last lg:order-none w-full sm:w-auto">
                        {/* Filter button moved to left (demo-style). Keep this area for sort controls if needed. */}
                    </div>
                </div>

                {/* Car Listings Grid */}
                <CarCardGrid
                    priceRange={priceRange}
                    mileageRange={mileageRange}
                    maxDueAtSigning={initMaxDueAtSigning}
                    mileagePerYear={initMileagePerYear}
                    maxMileagePerYear={initMaxMileagePerYear}
                    minLeaseTermMonths={initMinLeaseTermMonths}
                    makes={appliedMakes}
                    yearRange={yearRange}
                    models={appliedModels}
                    conditions={conditions}
                    photosOnly={hideNoPhotos}
                    daysOnMarket={daysOnMarket}
                    engines={engines}
                    bodyTypes={bodyTypes}
                    sortBy={selectedSort}
                    onFilteredCount={handleFilteredCount}
                    onPaginationChange={handlePaginationChange}
                    location={appliedLocationCoords}
                    currentPage={currentPage}
                    onPageChange={handlePageChange}
                />
            </div>

            {/* Mobile Filter Panel - Slides up from bottom on mobile and tablet screens */}
            {filterPanelVisible && (
                <>
                    {/* Desktop slide-in panel (left) - shown on lg+ */}
                    <div className={`hidden lg:block fixed inset-0 z-40`}>
                        <div className={`absolute inset-0 bg-black/40 cursor-pointer ${isFilterPanelClosing ? 'opacity-0' : 'opacity-100'}`} onClick={() => closeFilterPanel()} />
                        <style>{`
                                        @keyframes slideInFromLeft { from { transform: translateX(-100%); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
                                        @keyframes slideOutToLeft { from { transform: translateX(0); opacity: 1 } to { transform: translateX(-100%); opacity: 0 } }
                                        .desktop-slide-in { animation: slideInFromLeft ${FILTER_PANEL_ANIM_MS}ms cubic-bezier(.22,.99,.36,1) both; }
                                        .desktop-slide-out { animation: slideOutToLeft ${FILTER_PANEL_ANIM_MS}ms cubic-bezier(.22,.99,.36,1) both; }
                                    `}</style>
                        <div className={`fixed left-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 cursor-pointer ${isFilterPanelClosing ? 'desktop-slide-out' : 'desktop-slide-in'}`}>
                            <div className="p-6 overflow-y-auto max-h-screen">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                                    <button onClick={() => closeFilterPanel()} className="text-gray-500 hover:text-gray-700 focus:outline-none"><XMarkIcon className="h-6 w-6" /></button>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-black mb-2">Make</label>
                                    <div className="relative">
                                        <select value={selectedMake} onChange={(e) => handleMakeSelectChange(e.target.value)} className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500">
                                            <option>{ALL_MAKES}</option>
                                            {availableMakesOptions.map((m) => (<option key={m.label} value={m.label}>{m.label}</option>))}
                                        </select>
                                        <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-black mb-2">Model</label>
                                    <div className="relative">
                                        <select value={selectedModel} onChange={(e) => handleModelSelectChange(e.target.value)} className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500">
                                            <option>{ALL_MODELS}</option>
                                            {availableModels.map((m) => (<option key={m} value={m}>{m}</option>))}
                                        </select>
                                        <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    </div>
                                </div>
                                <button onClick={() => { handleSearch(); closeFilterPanel(); }} className="w-full bg-[#7800B0] text-white py-3 rounded-3xl font-medium hover:bg-white hover:text-[#7800B0] border-2 border-[#7800B0] transition-colors mb-6">Search</button>
                                <div className="space-y-4">
                                    <PriceAndPayment value={priceRange} onChange={setPriceRange} onApply={() => closeFilterPanel()} title="Monthly Payment" />
                                    {/* <Make value={makes} onChange={setMakes} conditions={conditions} availableOptions={availableMakesOptions} onApply={() => closeFilterPanel()} /> */}
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* Mobile panel (existing) */}
                    <div className="fixed inset-0 z-40 lg:hidden">
                        <style>{`
            .mobile-filter-backdrop { background-color: rgba(255,255,255,0.06); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
            @keyframes slideUpFromBottom { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            @keyframes slideDownToBottom { from { transform: translateY(0); opacity: 1; } to { transform: translateY(100%); opacity: 0; } }
            .mobile-filter-slide-up { animation: slideUpFromBottom ${FILTER_PANEL_ANIM_MS}ms cubic-bezier(.22,.99,.36,1) both; }
            .mobile-filter-slide-down { animation: slideDownToBottom ${FILTER_PANEL_ANIM_MS}ms cubic-bezier(.22,.99,.36,1) both; }
            .mobile-filter-backdrop { transition: opacity ${FILTER_PANEL_ANIM_MS}ms ease; }
          `}</style>

                        <div
                            className={`absolute inset-0 mobile-filter-backdrop cursor-pointer ${isFilterPanelClosing ? 'opacity-0' : 'opacity-100'}`}
                            onClick={() => closeFilterPanel()}
                        />

                        <div className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[90vh] overflow-y-auto shadow-2xl z-50 cursor-pointer ${isFilterPanelClosing ? 'mobile-filter-slide-down' : 'mobile-filter-slide-up'}`}>
                            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 flex items-center justify-between rounded-t-3xl">
                                <h2 className="text-lg font-bold text-gray-900">Filters</h2>
                                <button
                                    onClick={() => closeFilterPanel()}
                                    className="text-gray-500 hover:text-gray-700 focus:outline-none"
                                >
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="p-4 space-y-4 pb-20">
                                <div>
                                    <label className="block text-sm font-medium text-black mb-2">
                                        Make
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedMake}
                                            onChange={(e) => {
                                                handleMakeSelectChange(e.target.value);
                                            }}
                                            className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        >
                                            <option>{ALL_MAKES}</option>
                                            {availableMakesOptions.map((m) => (
                                                <option key={m.label} value={m.label}>
                                                    {m.label}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-black mb-2">
                                        Model
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={selectedModel}
                                            onChange={(e) => handleModelSelectChange(e.target.value)}
                                            className="w-full p-3 rounded-3xl appearance-none bg-[#EBEBEB] text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        >
                                            <option>{ALL_MODELS}</option>
                                            {availableModels.map((m) => (
                                                <option key={m} value={m}>
                                                    {m}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDownIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                    </div>
                                </div>

                                {/* <LocationFilter initialZip={appliedZip ?? undefined} initialRadius={appliedRadius ?? undefined} onApply={(zip, radius) => { handleLocationApply(zip, radius); closeFilterPanel(); }} onCancel={handleLocationCancel} /> */}
                                <PriceAndPayment value={priceRange} onChange={setPriceRange} onApply={() => closeFilterPanel()} title="Monthly Payment" />
                                {/* <Mileage value={mileageRange} onChange={setMileageRange} onApply={() => closeFilterPanel()} /> */}
                                {/* <Years
                                    minYear={yearRange.min}
                                    maxYear={yearRange.max}
                                    onChange={setYearRange}
                                    onApply={() => closeFilterPanel()}
                                /> */}
                                <Make value={makes} onChange={setMakes} conditions={conditions} availableOptions={availableMakesOptions} onApply={() => closeFilterPanel()} />
                                {/* <BodyType value={bodyTypes} onChange={setBodyTypes} counts={bodyTypeCounts} initialOpen={bodyFilterOpen} conditions={conditions} onApply={() => closeFilterPanel()} />
                                <Engine value={engines} onChange={setEngines} conditions={conditions} onApply={() => closeFilterPanel()} /> */}
                            </div>

                            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-4 flex gap-2 z-50 relative">
                                <button
                                    type="button"
                                    onClick={() => closeFilterPanel()}
                                    className="flex-1 px-4 py-3 border-2 border-[#7800B0] text-[#7800B0] rounded-3xl font-medium hover:bg-gray-100 transition pointer-events-auto"
                                >
                                    Close
                                </button>
                                <button
                                    type="button"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleSearch();
                                        closeFilterPanel();
                                    }}
                                    className="flex-1 px-4 py-3 bg-[#7800B0] text-white rounded-3xl font-medium hover:bg-purple-700 transition pointer-events-auto"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
