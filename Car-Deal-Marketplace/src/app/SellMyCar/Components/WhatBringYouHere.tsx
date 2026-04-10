// components/CarIntentSelector.tsx
"use client";

import { useState, useEffect } from 'react';
import { FaCar, FaHandshake, FaDollarSign } from 'react-icons/fa';
import { submitTradeIn } from '@/lib/api';
import { useSearchParams } from 'next/navigation';

interface Option {
    id: string;
    label: string;
    icon: JSX.Element;
}

const CarIntentSelector = () => {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
    const [showSummary, setShowSummary] = useState<boolean>(false);

    // Step 2 form state
    const [state, setState] = useState<string>('FL');
    const [plateOrVin, setPlateOrVin] = useState<string>('');
    const [zipCode, setZipCode] = useState<string>('');

    // Car data (populated from VIN lookup when available)
    const [carData, setCarData] = useState<{
        year?: number | string;
        make?: string;
        model?: string;
        vin?: string;
        image?: string | null;
        trims?: string[];
        selectedTrim?: string;
    }>({ year: '', make: '', model: '', vin: '', image: null, trims: [], selectedTrim: '' });

    // VIN lookup state
    const [vinLoading, setVinLoading] = useState(false);
    const [vinError, setVinError] = useState<string | null>(null);

    const fetchVinData = async (vin: string) => {
        if (!vin || vin.length !== 17) return;
        setVinLoading(true);
        setVinError(null);
        try {
            const res = await fetch(`/api/vin?vin=${encodeURIComponent(vin)}`);
            if (!res.ok) {
                const errJson = await res.json().catch(() => null);
                throw new Error(errJson?.error || (await res.text()) || 'Failed to decode VIN');
            }
            const data = await res.json();

            // Map common fields from VIN response (matches ListingManagement mapping)
            const year = data?.vehicle?.year || data?.year;
            const make = data?.make || data?.manufacturer || data?.vehicle?.make;
            const model = data?.model || data?.vehicle?.model;
            const trim = data?.trim || data?.style || data?.vehicle?.trim;
            const engine = data?.engine || null;

            const photos = Array.isArray(data.photos) ? data.photos : [];
            const firstPhoto = photos.length > 0 ? photos[0] : null;

            setCarData((prev) => ({
                ...prev,
                year: year ?? prev.year,
                make: make ?? prev.make,
                model: model ?? prev.model,
                vin: vin,
                image: firstPhoto ?? prev.image ?? `https://via.placeholder.com/300x200?text=${encodeURIComponent(String(year || 'Car'))}`,
                trims: prev.trims && prev.trims.length > 0 ? prev.trims : (trim ? [trim] : []),
                selectedTrim: prev.selectedTrim || (trim ? String(trim) : ''),
            }));

        } catch (err: any) {
            console.error('VIN lookup failed', err);
            setVinError(err?.message || 'Failed to decode VIN');
        } finally {
            setVinLoading(false);
        }
    };

    const handlePlateOrVinChange = (val: string) => {
        setPlateOrVin(val);
        // If it's exactly 17 chars, attempt VIN decode
        if (val && val.length === 17) {
            // uppercase VIN for consistency
            fetchVinData(val.toUpperCase());
        }
    };

    // Allow manual trim entry (toggle between dropdown and text input)
    const [manualTrimMode, setManualTrimMode] = useState<boolean>(false);

    // Step 4 form state (hardcoded defaults)
    const [mileage, setMileage] = useState<string>('20000');
    const [isMileageCorrect, setIsMileageCorrect] = useState<boolean>(true);
    const [exteriorColor, setExteriorColor] = useState<string>('Gray');
    const [optionsSelected, setOptionsSelected] = useState<string[]>(['Leather', 'Navigation', 'Sunroof / Moonroof']);
    const [ownershipStatus, setOwnershipStatus] = useState<'Owned' | 'Leased' | 'Financed'>('Financed');
    const [accidentHistory, setAccidentHistory] = useState<'None' | '1' | '+2'>('None');
    const [carCondition, setCarCondition] = useState<'Amazing' | 'Good' | 'Rough'>('Amazing');
    const [tireCondition, setTireCondition] = useState<'Good To Go' | 'Mismatched' | 'Needs Replacement'>('Good To Go');
    const [wheelDamage, setWheelDamage] = useState<'No' | 'Yes'>('No');
    const [mechanicalDefects, setMechanicalDefects] = useState<'No' | 'Yes'>('No');
    const [drivingIssues, setDrivingIssues] = useState<'No' | 'Yes'>('No');
    const [exteriorDamage, setExteriorDamage] = useState<'No' | 'Yes'>('No');
    const [windshieldIssues, setWindshieldIssues] = useState<'No' | 'Yes'>('No');
    const [aftermarketParts, setAftermarketParts] = useState<'No' | 'Yes'>('No');
    const [smokedIn, setSmokedIn] = useState<'No' | 'Yes'>('No');
    const [keysCount, setKeysCount] = useState<'1' | '+2'>('+2');
    const [considerTradeIn, setConsiderTradeIn] = useState<'Yes' | 'No'>('Yes');
    const [interestedIn, setInterestedIn] = useState<string[]>([]);
    const [tradeInMake, setTradeInMake] = useState<string>('');
    const [tradeInModel, setTradeInModel] = useState<string>('');
    const [tradeInYearFrom, setTradeInYearFrom] = useState<string>('');
    const [tradeInYearTo, setTradeInYearTo] = useState<string>('');

    // Step 5 contact form state
    const [firstName, setFirstName] = useState<string>('');
    const [lastName, setLastName] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [subscribeUpdates, setSubscribeUpdates] = useState<boolean>(true);

    // Accordion open state for Step 4
    const [openSection, setOpenSection] = useState<'basic' | 'condition' | 'additional' | 'trade' | null>('basic');

    const toggleSection = (section: 'basic' | 'condition' | 'additional' | 'trade') => {
        setOpenSection((prev) => (prev === section ? null : section));
    };

    const options: Option[] = [
        {
            id: 'sell',
            label: 'Sell my car',
            icon: <FaCar className="text-[#7800B0] text-5xl" />,
        },
        {
            id: 'trade',
            label: 'Trade in my car',
            icon: <FaHandshake className="text-[#7800B0] text-5xl" />,
        },
        {
            id: 'value',
            label: 'Just want a value',
            icon: <FaDollarSign className="text-[#7800B0] text-5xl" />,
        },
    ];

    const searchParams = useSearchParams();

    useEffect(() => {
        if (!searchParams) return;
        const step = searchParams.get('step');
        const option = searchParams.get('option');
        const st = searchParams.get('state');
        const pov = searchParams.get('plateOrVin');
        const zip = searchParams.get('zipCode');

        if (option) setSelectedOption(option);
        if (step) {
            const n = parseInt(step as string, 10);
            if ([1, 2, 3, 4, 5, 6].includes(n)) setCurrentStep(n as 1 | 2 | 3 | 4 | 5 | 6);
        }
        if (st) setState(st);
        if (pov) {
            setPlateOrVin(pov);
            if (pov.length === 17) fetchVinData(pov.toUpperCase());
        }
        if (zip) setZipCode(zip);
    }, [searchParams]);

    const handleOptionClick = (id: string) => {
        // Start the same multi-step flow for trade, sell, and value intents
        if (['trade', 'sell', 'value'].includes(id)) {
            setSelectedOption(id);
            setCurrentStep(2);
        } else {
            setSelectedOption(id);
        }
    };

    const handleBackToStep1 = () => {
        setCurrentStep(1);
    };

    const handleStep2Submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!plateOrVin.trim() || !zipCode.trim()) {
            alert('Please fill in all fields.');
            return;
        }

        // If user entered a 17-char VIN, ensure we complete VIN lookup before proceeding
        try {
            if (plateOrVin && plateOrVin.trim().length === 17) {
                const vin = plateOrVin.trim().toUpperCase();
                // If carData.vin already matches, skip
                if (String(carData.vin || '').toUpperCase() !== vin) {
                    await fetchVinData(vin);
                }
            }
        } catch (err) {
            // VIN fetch errors are already handled inside fetchVinData; proceed anyway
            console.warn('VIN lookup during submit failed', err);
        }

        setCurrentStep(3);
    };

    const handleBackToStep2 = () => {
        setCurrentStep(2);
    };

    const handleStep3Submit = () => {
        setCurrentStep(4);
    };

    const handleBackToStep3 = () => {
        setCurrentStep(3);
    };

    const handleStep4Submit = () => {
        setCurrentStep(5);
    };

    const handleBackToStep4 = () => {
        setCurrentStep(4);
    };

    // Helper function to format all car condition details into a seller note
    const generateSellerNote = () => {
        const notes: string[] = [];

        if (accidentHistory) notes.push(`Accident History: ${accidentHistory}`);
        if (carCondition) notes.push(`Car Condition: ${carCondition}`);
        if (tireCondition) notes.push(`Tire Condition: ${tireCondition}`);
        if (wheelDamage !== 'No') notes.push(`Wheel Damage: ${wheelDamage}`);
        if (mechanicalDefects !== 'No') notes.push(`Mechanical Defects: ${mechanicalDefects}`);
        if (drivingIssues !== 'No') notes.push(`Driving Issues: ${drivingIssues}`);
        if (exteriorDamage !== 'No') notes.push(`Exterior Damage: ${exteriorDamage}`);
        if (windshieldIssues !== 'No') notes.push(`Windshield Issues: ${windshieldIssues}`);
        if (aftermarketParts !== 'No') notes.push(`Aftermarket Parts: ${aftermarketParts}`);
        if (smokedIn !== 'No') notes.push(`Smoked In: ${smokedIn}`);
        if (keysCount) notes.push(`Number of Keys: ${keysCount}`);

        return notes.join('\n');
    };

    const handleStep5Submit = async () => {
        try {
            // Build lookingFor string from trade-in fields
            let lookingFor = '';
            if (considerTradeIn === 'Yes' && (tradeInMake || tradeInModel || tradeInYearFrom || tradeInYearTo)) {
                const parts = [];
                if (tradeInYearFrom && tradeInYearTo) {
                    parts.push(`${tradeInYearFrom}-${tradeInYearTo}`);
                } else if (tradeInYearFrom) {
                    parts.push(tradeInYearFrom);
                }
                if (tradeInMake) parts.push(tradeInMake);
                if (tradeInModel) parts.push(tradeInModel);
                lookingFor = parts.join(' ');
            }

            // Prepare data for API submission
            const tradeInData = {
                stateOfRegistration: state,
                licensePlateOrVin: plateOrVin,
                zipCode: zipCode,
                year: carData.year,
                make: carData.make,
                model: carData.model,
                vin: carData.vin,
                trim: carData.selectedTrim,
                mileage: parseInt(mileage),
                mileageConfirmed: isMileageCorrect,
                exteriorColor: exteriorColor,
                options: optionsSelected,
                ownershipStatus: ownershipStatus,
                accidentHistory: accidentHistory,
                carCondition: carCondition,
                tireCondition: tireCondition,
                wheelDamage: wheelDamage === 'Yes',
                mechanicalDefects: mechanicalDefects === 'Yes',
                drivingIssues: drivingIssues === 'Yes',
                exteriorDamage: exteriorDamage === 'Yes',
                windshieldIssues: windshieldIssues === 'Yes',
                aftermarketParts: aftermarketParts === 'Yes',
                smokedIn: smokedIn === 'Yes',
                numberOfKeys: keysCount,
                considerTradeIn: considerTradeIn === 'Yes',
                interestedIn: interestedIn,
                lookingFor: lookingFor || undefined,
                firstName: firstName,
                lastName: lastName,
                phone: phone,
                email: email,
            };

            // Submit to backend
            const result = await submitTradeIn(tradeInData);
            console.log('Trade-in submitted successfully:', result);

            // Send confirmation to lead and notify admin with full submission using dedicated trade-in email API
            try {
                await fetch('/api/send-tradein-email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: email,
                        name: `${firstName} ${lastName}`.trim(),
                        phone: phone || null,
                        tradeInData: tradeInData,
                    }),
                });
            } catch (e) {
                console.warn('Failed to send notification emails', e);
            }

            // Send to HubSpot Contact CRM (non-blocking)
            try {
                const hubspotPayload = {
                    properties: {
                        email: email || undefined,
                        phone: phone || undefined,
                        firstname: firstName || undefined,
                        lastname: lastName || undefined,
                        condition: carCondition || undefined,
                        // Step 1 intent as the contact title (e.g. "Sell my car")
                        title: options.find(o => o.id === selectedOption)?.label || undefined,
                        exterior_color: exteriorColor || undefined,
                        mileage: mileage ? parseInt(mileage) : undefined,
                        vehicle_make: carData.make || undefined,
                        vehicle_model: carData.model || undefined,
                        vehicle_year: carData.year ? String(carData.year) : undefined,
                        vin: carData.vin || undefined,
                        zipcode: zipCode || undefined,
                        seller_notes: generateSellerNote() || undefined,
                    },
                };

                await fetch('/api/send-to-hubspot', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(hubspotPayload),
                });
            } catch (e) {
                console.warn('Failed to send data to HubSpot', e);
            }

            // Navigate to success step (Step 6)
            setShowSummary(false);
            setCurrentStep(6);
        } catch (error) {
            console.error('Error submitting trade-in:', error);
            alert('There was an error submitting your request. Please try again.');
        }
    };

    // --- STEP 1 ---
    if (currentStep === 1) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto">
                    {/* Header */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        What brings you here today?
                    </h1>

                    {/* Progress bar */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                            <div className="bg-[#7800B0] h-2 rounded-full w-1/5"></div>
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Step 1 of 5</span>
                    </div>

                    {/* Options */}
                    <div className="space-y-4">
                        {options.map((option) => (
                            <button
                                key={option.id}
                                onClick={() => handleOptionClick(option.id)}
                                className={`w-full p-6 border rounded-lg flex flex-col items-center justify-center transition-all duration-200 ${selectedOption === option.id
                                    ? 'border-gray-300 text-white shadow-md hover:bg-gray-100'
                                    : 'border-gray-300 border-2 hover:bg-gray-100'
                                    }`}
                            >
                                <div className="mb-3">{option.icon}</div>
                                <span className="text-lg font-bold text-black">{option.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // --- STEP 2 ---
    if (currentStep === 2 && (selectedOption === 'trade' || selectedOption === 'sell' || selectedOption === 'value')) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto">
                    {/* Header */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        OK, let’s find your car
                    </h1>
                    <p className="text-sm text-gray-600 mb-6 text-center">
                        Tell us about your car and where it’s located.
                    </p>

                    {/* Progress bar */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                            <div className="bg-[#7800B0] h-2 rounded-full w-2/5"></div>
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Step 2 of 5</span>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleStep2Submit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
                        {/* State of Registration */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                State of registration
                            </label>
                            <select
                                value={state}
                                onChange={(e) => setState(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                required
                            >
                                {[
                                    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
                                    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
                                    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
                                    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
                                    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
                                ].map((abbr) => (
                                    <option key={abbr} value={abbr}>{abbr}</option>
                                ))}
                            </select>
                        </div>

                        {/* License Plate or VIN */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                License plate or VIN
                            </label>
                            <input
                                type="text"
                                value={plateOrVin}
                                onChange={(e) => handlePlateOrVinChange(e.target.value)}
                                placeholder="Enter license plate or VIN"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                required
                            />
                        </div>

                        {/* ZIP Code */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                ZIP Code
                            </label>
                            <input
                                type="text"
                                value={zipCode}
                                onChange={(e) => setZipCode(e.target.value)}
                                placeholder="Enter ZIP code"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                required
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4 mt-6">
                            <button
                                type="button"
                                onClick={handleBackToStep1}
                                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                className="flex-1 py-3 px-4 bg-[#7800B0] text-white rounded-lg font-medium hover:bg-[#5a008c] transition"
                            >
                                Continue
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    // --- STEP 3 ---
    if (currentStep === 3 && (selectedOption === 'trade' || selectedOption === 'sell' || selectedOption === 'value')) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto">
                    {/* Header */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        Found it! Confirm the details
                    </h1>
                    <p className="text-sm text-gray-600 mb-6 text-center">
                        The VIN was a match. Just add what's missing.
                    </p>

                    {/* Progress bar */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                            <div className="bg-[#7800B0] h-2 rounded-full w-3/5"></div>
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Step 3 of 5</span>
                    </div>

                    {/* Car Card */}
                    <div className="bg-white p-6 rounded-lg shadow-md text-center">
                        <img
                            src={carData.image || `https://via.placeholder.com/300x200?text=${encodeURIComponent(String(carData.year || 'Car'))}`}
                            alt={`${carData.year || ''} ${carData.make || ''} ${carData.model || ''}`}
                            className="mx-auto w-full max-w-xs rounded-lg mb-4"
                        />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                            {`${carData.year ?? ''} ${carData.make ?? ''} ${carData.model ?? ''}`.trim() || 'Vehicle details'}
                        </h2>

                        {/* Always-editable details (Year / Make / Model) */}
                        <div className="mb-4 text-left space-y-2">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Year</label>
                                <input
                                    type="text"
                                    value={carData.year ?? ''}
                                    onChange={(e) => setCarData((p) => ({ ...p, year: e.target.value }))}
                                    placeholder="e.g. 2020"
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Make</label>
                                <input
                                    type="text"
                                    value={carData.make ?? ''}
                                    onChange={(e) => setCarData((p) => ({ ...p, make: e.target.value }))}
                                    placeholder="e.g. Toyota"
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Model</label>
                                <input
                                    type="text"
                                    value={carData.model ?? ''}
                                    onChange={(e) => setCarData((p) => ({ ...p, model: e.target.value }))}
                                    placeholder="e.g. Camry"
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                />
                            </div>
                        </div>

                        <p className="text-sm text-gray-500 mb-4">{carData.vin}</p>

                        {/* Trim Selection */}
                        <div className="mt-4 text-left">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Trim
                            </label>
                            {manualTrimMode ? (
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        value={carData.selectedTrim || ''}
                                        onChange={(e) => setCarData((p) => ({ ...p, selectedTrim: e.target.value }))}
                                        placeholder="Enter trim (e.g. LX, Sport)"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setManualTrimMode(false)}
                                        className="text-sm text-blue-600 hover:underline"
                                    >
                                        Use dropdown
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    <select
                                        value={carData.selectedTrim || ''}
                                        onChange={(e) => setCarData((p) => ({ ...p, selectedTrim: e.target.value }))}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                    >
                                        <option value="">Select a trim</option>
                                        {(carData.trims || []).map((trim) => (
                                            <option key={trim} value={trim}>
                                                {trim}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="flex items-center justify-between mt-1">
                                        <p className="text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => setManualTrimMode(true)}>
                                            Enter trim manually
                                        </p>
                                        <p className="text-xs text-blue-600 mt-1">How do I find the trim?</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-4 mt-6">
                        <button
                            type="button"
                            onClick={handleBackToStep2}
                            className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                        >
                            Back
                        </button>
                        <button
                            type="button"
                            onClick={handleStep3Submit}
                            className="flex-1 py-3 px-4 bg-[#7800B0] text-white rounded-lg font-medium hover:bg-[#5a008c] transition"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- STEP 4 ---
    if (currentStep === 4 && (selectedOption === 'trade' || selectedOption === 'sell' || selectedOption === 'value')) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto">
                    {/* Header */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        Tell us more about your car
                    </h1>
                    <p className="text-sm text-gray-600 mb-6 text-center">
                        Help us give you the best offer.
                    </p>

                    {/* Progress bar */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                            <div className="bg-[#7800B0] h-2 rounded-full w-4/5"></div>
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Step 4 of 5</span>
                    </div>

                    {/* Form */}
                    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">

                        {/* Basic Info Section (accordion) */}
                        <div className="border-b pb-4">
                            <button
                                type="button"
                                onClick={() => toggleSection('basic')}
                                className="w-full text-left flex items-center justify-between"
                            >
                                <h2 className="text-lg font-semibold text-gray-900 mb-2">Basic info <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">Required</span></h2>
                                <span className="text-gray-500">{openSection === 'basic' ? '−' : '+'}</span>
                            </button>
                            {openSection === 'basic' && (
                                <div>
                                    {/* Mileage */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Mileage <span className="text-xs ml-1">ℹ️</span>
                                        </label>
                                        <div className="flex items-center">
                                            <input
                                                type="text"
                                                value={mileage}
                                                onChange={(e) => setMileage(e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                                placeholder="e.g. 20000"
                                            />
                                            <span className="px-3 py-3 border-t border-r border-b border-gray-300 bg-gray-50 text-gray-700">mi</span>
                                        </div>
                                    </div>

                                    {/* Mileage Confirmation */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Are you sure this is the correct mileage on your odometer?
                                        </label>
                                        <div className="flex items-center">
                                            <input
                                                type="checkbox"
                                                id="mileageConfirm"
                                                checked={isMileageCorrect}
                                                onChange={() => setIsMileageCorrect(!isMileageCorrect)}
                                                className="mr-2"
                                            />
                                            <label htmlFor="mileageConfirm" className="text-sm text-gray-700">
                                                Yes, I'm sure.
                                            </label>
                                        </div>
                                    </div>

                                    {/* Exterior Color */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            What is the exterior color of your car?
                                        </label>
                                        <select
                                            value={exteriorColor}
                                            onChange={(e) => setExteriorColor(e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                        >
                                            <option value="Black">Black</option>
                                            <option value="White">White</option>
                                            <option value="Gray">Gray</option>
                                            <option value="Red">Red</option>
                                            <option value="Blue">Blue</option>
                                            <option value="Silver">Silver</option>
                                        </select>
                                    </div>

                                    {/* Options */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Any options?
                                        </label>
                                        {['Leather', 'Navigation', 'Sunroof / Moonroof'].map((opt) => (
                                            <div key={opt} className="flex items-center mb-1">
                                                <input
                                                    type="checkbox"
                                                    id={`option-${opt}`}
                                                    checked={optionsSelected.includes(opt)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setOptionsSelected([...optionsSelected, opt]);
                                                        } else {
                                                            setOptionsSelected(optionsSelected.filter(o => o !== opt));
                                                        }
                                                    }}
                                                    className="mr-2"
                                                />
                                                <label htmlFor={`option-${opt}`} className="text-sm text-gray-700">
                                                    {opt}
                                                </label>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Ownership Status */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            What's the ownership status of your car?
                                        </label>
                                        <div className="flex gap-2">
                                            {['Owned', 'Leased', 'Financed'].map((status) => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() => setOwnershipStatus(status as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${ownershipStatus === status
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Condition and History Section (accordion) */}
                        <div className="border-b pb-4">
                            <button
                                type="button"
                                onClick={() => toggleSection('condition')}
                                className="w-full text-left flex items-center justify-between"
                            >
                                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                    Condition and history <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">Required</span>
                                </h2>
                                <span className="text-gray-500">{openSection === 'condition' ? '−' : '+'}</span>
                            </button>
                            {openSection === 'condition' && (
                                <div>
                                    {/* Accident History */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Has your car been in any accidents?
                                        </label>
                                        <div className="flex gap-2">
                                            {['None', '1', '+2'].map((accident) => (
                                                <button
                                                    key={accident}
                                                    type="button"
                                                    onClick={() => setAccidentHistory(accident as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${accidentHistory === accident
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {accident}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Car Condition */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Review your car’s condition
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                { title: 'Amazing', desc: 'Runs perfectly and looks new. Well-maintained and ready for many more miles.' },
                                                { title: 'Good', desc: 'A few minor scratches from normal use. Runs well with no major repairs needed.' },
                                                { title: 'Rough', desc: 'It needs work—paint, repairs, and a good mechanic.' },
                                            ].map((cond) => (
                                                <button
                                                    key={cond.title}
                                                    type="button"
                                                    onClick={() => setCarCondition(cond.title as any)}
                                                    className={`p-3 border rounded-lg text-left text-sm transition ${carCondition === cond.title
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    <div className="font-bold">{cond.title}</div>
                                                    <div className="text-xs mt-1">{cond.desc}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Tire Condition */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            How are the tires?
                                        </label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[
                                                { title: 'Good To Go', desc: 'Tires are in great condition.' },
                                                { title: 'Mismatched', desc: 'Some tires are in great condition and some will need to be replaced.' },
                                                { title: 'Needs Replacement', desc: 'Tires are in poor condition.' },
                                            ].map((tire) => (
                                                <button
                                                    key={tire.title}
                                                    type="button"
                                                    onClick={() => setTireCondition(tire.title as any)}
                                                    className={`p-3 border rounded-lg text-left text-sm transition ${tireCondition === tire.title
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    <div className="font-bold">{tire.title}</div>
                                                    <div className="text-xs mt-1">{tire.desc}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Wheel Damage */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Any wheel damage?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((damage) => (
                                                <button
                                                    key={damage}
                                                    type="button"
                                                    onClick={() => setWheelDamage(damage as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${wheelDamage === damage
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {damage}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Mechanical Defects */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Does your car have any mechanical defects or dashboard warnings?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((defect) => (
                                                <button
                                                    key={defect}
                                                    type="button"
                                                    onClick={() => setMechanicalDefects(defect as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${mechanicalDefects === defect
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {defect}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Driving Issues */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Does your car have any issues that prevent it from being driven?
                                        </label>
                                        <p className="text-xs text-gray-500 mb-2">
                                            The car must be able to start and move under its own power.
                                        </p>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((issue) => (
                                                <button
                                                    key={issue}
                                                    type="button"
                                                    onClick={() => setDrivingIssues(issue as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${drivingIssues === issue
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {issue}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Exterior Damage */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Does your car have any exterior damage, including hail damage?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((damage) => (
                                                <button
                                                    key={damage}
                                                    type="button"
                                                    onClick={() => setExteriorDamage(damage as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${exteriorDamage === damage
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {damage}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Windshield Issues */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Does the windshield need replacing, have cracks, or have chips larger than a dime?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((issue) => (
                                                <button
                                                    key={issue}
                                                    type="button"
                                                    onClick={() => setWindshieldIssues(issue as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${windshieldIssues === issue
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {issue}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Aftermarket Parts */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Are there any aftermarket parts on your car?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((part) => (
                                                <button
                                                    key={part}
                                                    type="button"
                                                    onClick={() => setAftermarketParts(part as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${aftermarketParts === part
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {part}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Smoked In */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Has your car been smoked in?
                                        </label>
                                        <div className="flex gap-2">
                                            {['No', 'Yes'].map((smoke) => (
                                                <button
                                                    key={smoke}
                                                    type="button"
                                                    onClick={() => setSmokedIn(smoke as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${smokedIn === smoke
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {smoke}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Keys Count */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            How many keys do you have?
                                        </label>
                                        <div className="flex gap-2">
                                            {['1', '+2'].map((key) => (
                                                <button
                                                    key={key}
                                                    type="button"
                                                    onClick={() => setKeysCount(key as any)}
                                                    className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${keysCount === key
                                                        ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                        : 'border-gray-300 hover:bg-gray-50 text-black'
                                                        }`}
                                                >
                                                    {key}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Consider Trade-In Section (accordion) */}
                        <div>
                            <button
                                type="button"
                                onClick={() => toggleSection('trade')}
                                className="w-full text-left flex items-center justify-between"
                            >
                                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                                    Consider trade-in? <span className="text-xs bg-gray-200 px-2 py-0.5 rounded">Required</span>
                                </h2>
                                <span className="text-gray-500">{openSection === 'trade' ? '−' : '+'}</span>
                            </button>
                            {openSection === 'trade' && (
                                <div>
                                    <p className="text-sm text-gray-600 mb-3">
                                        Save on taxes by trading in your car. In most states, you can subtract your trade-in amount from the price of your new car. For example, if your new car costs $35,000 and you get $20,000 for your trade-in, you’ll only pay taxes on $15,000. Ready to save?
                                    </p>

                                    <div className="flex gap-2 mb-4">
                                        {['Yes', 'No'].map((trade) => (
                                            <button
                                                key={trade}
                                                type="button"
                                                onClick={() => setConsiderTradeIn(trade as any)}
                                                className={`flex-1 py-2 px-4 border rounded-lg text-sm font-medium transition ${considerTradeIn === trade
                                                    ? 'bg-[#7800B0] text-white border-[#7800B0]'
                                                    : 'border-gray-300 hover:bg-gray-50 text-black'
                                                    }`}
                                            >
                                                {trade}
                                            </button>
                                        ))}
                                    </div>

                                    {considerTradeIn === 'Yes' && (
                                        <>
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Tell us what you’re interested in
                                                </label>
                                                {['New', 'Used', 'Certified Pre-Owned'].map((interest) => (
                                                    <div key={interest} className="flex items-center mb-1">
                                                        <input
                                                            type="checkbox"
                                                            id={`interest-${interest}`}
                                                            checked={interestedIn.includes(interest)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setInterestedIn([...interestedIn, interest]);
                                                                } else {
                                                                    setInterestedIn(interestedIn.filter(i => i !== interest));
                                                                }
                                                            }}
                                                            className="mr-2"
                                                        />
                                                        <label htmlFor={`interest-${interest}`} className="text-sm text-gray-700">
                                                            {interest}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    What type of car?
                                                </label>
                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 mb-1">Make</label>
                                                        <select
                                                            value={tradeInMake}
                                                            onChange={(e) => setTradeInMake(e.target.value)}
                                                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                                        >
                                                            <option value="">Select Make</option>
                                                            <option value="Toyota">Toyota</option>
                                                            <option value="Honda">Honda</option>
                                                            <option value="Ford">Ford</option>
                                                            <option value="BMW">BMW</option>
                                                            <option value="Mercedes">Mercedes</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 mb-1">Model</label>
                                                        <select
                                                            value={tradeInModel}
                                                            onChange={(e) => setTradeInModel(e.target.value)}
                                                            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                                        >
                                                            <option value="">Select Model</option>
                                                            <option value="Camry">Camry</option>
                                                            <option value="Civic">Civic</option>
                                                            <option value="F-150">F-150</option>
                                                            <option value="3 Series">3 Series</option>
                                                            <option value="C-Class">C-Class</option>
                                                        </select>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <div className="flex-1">
                                                            <label className="block text-xs font-medium text-gray-700 mb-1">Year From</label>
                                                            <select
                                                                value={tradeInYearFrom}
                                                                onChange={(e) => setTradeInYearFrom(e.target.value)}
                                                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                                            >
                                                                <option value="">Select</option>
                                                                {[2020, 2021, 2022, 2023, 2024, 2025].map(year => (
                                                                    <option key={year} value={year.toString()}>{year}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div className="flex-1">
                                                            <label className="block text-xs font-medium text-gray-700 mb-1">Year To</label>
                                                            <select
                                                                value={tradeInYearTo}
                                                                onChange={(e) => setTradeInYearTo(e.target.value)}
                                                                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                                            >
                                                                <option value="">Select</option>
                                                                {[2020, 2021, 2022, 2023, 2024, 2025].map(year => (
                                                                    <option key={year} value={year.toString()}>{year}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-4 mt-6">
                            <button
                                type="button"
                                onClick={handleBackToStep3}
                                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={handleStep4Submit}
                                className="flex-1 py-3 px-4 bg-[#7800B0] text-white rounded-lg font-medium hover:bg-[#5a008c] transition"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- STEP 5 ---
    if (currentStep === 5 && (selectedOption === 'trade' || selectedOption === 'sell' || selectedOption === 'value')) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto">
                    {/* Header */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
                        Add your contact info
                    </h1>
                    <p className="text-sm text-gray-600 mb-6 text-center">
                        So we can share if local dealers have offers for your car.
                    </p>

                    {/* Progress bar */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                            <div className="bg-[#7800B0] h-2 rounded-full w-full"></div>
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Step 5 of 5</span>
                    </div>

                    {/* Form */}
                    <div className="bg-white p-6 rounded-lg shadow-md space-y-6">

                        {/* First Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                First name
                            </label>
                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                placeholder="Jamie"
                            />
                        </div>

                        {/* Last Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Last name
                            </label>
                            <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                placeholder="Lane"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone
                            </label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                placeholder="+1"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7800B0] text-black"
                                placeholder="jlane@gmail.com"
                            />
                        </div>

                        {/* Subscribe Checkbox */}
                        <div className="flex items-start">
                            <input
                                type="checkbox"
                                id="subscribeUpdates"
                                checked={subscribeUpdates}
                                onChange={() => setSubscribeUpdates(!subscribeUpdates)}
                                className="mt-1 mr-2"
                            />
                            <label htmlFor="subscribeUpdates" className="text-sm text-gray-700">
                                I want monthly updates on my car’s value.
                            </label>
                        </div>

                        {/* Legal Disclaimer */}
                        <div className="text-xs text-gray-500 mt-4">
                            We require your email and phone numbers to send you your offer. By clicking "Get my offer", I agree to receive communications from CarDealMarketplace, participating dealers, and their agents relating to my offer(s). I agree to receive calls and text messages (including via automation). I can opt out at any time. I also agree to the{' '}
                            <a href="#" className="underline">
                                terms of use
                            </a>{' '}
                            and{' '}
                            <a href="#" className="underline">
                                privacy policy
                            </a>
                            . This consent is not required as a condition of purchase. Standard message and data rates may apply. Not all vehicles are eligible. Dealer inspection required.
                        </div>

                        {/* Show Summary + Car Model */}
                        <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                            <button
                                type="button"
                                className="pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-black hover:bg-gray-50 transition"
                                onClick={() => setShowSummary(!showSummary)}
                            >
                                {showSummary ? 'Hide Summary' : 'Show Summary'}
                            </button>
                            <span className="text-sm font-medium text-gray-900">BMW 3 Series</span>
                        </div>

                        {/* Summary Section */}
                        {showSummary && (
                            <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">Complete Summary</h3>

                                {/* Step 1 Summary */}
                                <div className="mb-4 pb-4 border-b border-gray-300">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Step 1: Your Selection</h4>
                                    <p className="text-sm text-gray-700">
                                        <span className="font-medium">Intent:</span> {options.find(o => o.id === selectedOption)?.label || 'N/A'}
                                    </p>
                                </div>

                                {/* Step 2 Summary */}
                                <div className="mb-4 pb-4 border-b border-gray-300">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Step 2: Car Location</h4>
                                    <div className="space-y-1 text-sm text-gray-700">
                                        <p><span className="font-medium">State of Registration:</span> {state}</p>
                                        <p><span className="font-medium">License Plate/VIN:</span> {plateOrVin}</p>
                                        <p><span className="font-medium">ZIP Code:</span> {zipCode}</p>
                                    </div>
                                </div>

                                {/* Step 3 Summary */}
                                <div className="mb-4 pb-4 border-b border-gray-300">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Step 3: Car Details</h4>
                                    <div className="space-y-1 text-sm text-gray-700">
                                        <p><span className="font-medium">Year:</span> {carData.year}</p>
                                        <p><span className="font-medium">Make:</span> {carData.make}</p>
                                        <p><span className="font-medium">Model:</span> {carData.model}</p>
                                        <p><span className="font-medium">VIN:</span> {carData.vin}</p>
                                        <p><span className="font-medium">Trim:</span> {carData.selectedTrim}</p>
                                    </div>
                                </div>

                                {/* Step 4 Summary */}
                                <div className="mb-4 pb-4 border-b border-gray-300">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Step 4: Car Information</h4>

                                    {/* Basic Info */}
                                    <div className="mb-3">
                                        <p className="font-medium text-gray-800 mb-1">Basic Info:</p>
                                        <div className="space-y-1 text-sm text-gray-700 ml-4">
                                            <p><span className="font-medium">Mileage:</span> {mileage} mi</p>
                                            <p><span className="font-medium">Mileage Confirmed:</span> {isMileageCorrect ? 'Yes' : 'No'}</p>
                                            <p><span className="font-medium">Exterior Color:</span> {exteriorColor}</p>
                                            <p><span className="font-medium">Options:</span> {optionsSelected.length > 0 ? optionsSelected.join(', ') : 'None'}</p>
                                            <p><span className="font-medium">Ownership Status:</span> {ownershipStatus}</p>
                                        </div>
                                    </div>

                                    {/* Condition and History */}
                                    <div className="mb-3">
                                        <p className="font-medium text-gray-800 mb-1">Condition & History:</p>
                                        <div className="space-y-1 text-sm text-gray-700 ml-4">
                                            <p><span className="font-medium">Accident History:</span> {accidentHistory}</p>
                                            <p><span className="font-medium">Car Condition:</span> {carCondition}</p>
                                            <p><span className="font-medium">Tire Condition:</span> {tireCondition}</p>
                                            <p><span className="font-medium">Wheel Damage:</span> {wheelDamage}</p>
                                            <p><span className="font-medium">Mechanical Defects:</span> {mechanicalDefects}</p>
                                            <p><span className="font-medium">Driving Issues:</span> {drivingIssues}</p>
                                            <p><span className="font-medium">Exterior Damage:</span> {exteriorDamage}</p>
                                            <p><span className="font-medium">Windshield Issues:</span> {windshieldIssues}</p>
                                            <p><span className="font-medium">Aftermarket Parts:</span> {aftermarketParts}</p>
                                            <p><span className="font-medium">Smoked In:</span> {smokedIn}</p>
                                            <p><span className="font-medium">Number of Keys:</span> {keysCount}</p>
                                        </div>
                                    </div>

                                    {/* Trade-In Info */}
                                    <div>
                                        <p className="font-medium text-gray-800 mb-1">Trade-In Interest:</p>
                                        <div className="space-y-1 text-sm text-gray-700 ml-4">
                                            <p><span className="font-medium">Consider Trade-In:</span> {considerTradeIn}</p>
                                            {considerTradeIn === 'Yes' && (
                                                <>
                                                    <p><span className="font-medium">Interested In:</span> {interestedIn.length > 0 ? interestedIn.join(', ') : 'None selected'}</p>
                                                    {(tradeInMake || tradeInModel || tradeInYearFrom || tradeInYearTo) && (
                                                        <p>
                                                            <span className="font-medium">Looking For:</span>{' '}
                                                            {tradeInYearFrom && `${tradeInYearFrom}`}
                                                            {tradeInYearTo && tradeInYearFrom !== tradeInYearTo && `-${tradeInYearTo}`}
                                                            {tradeInMake && ` ${tradeInMake}`}
                                                            {tradeInModel && ` ${tradeInModel}`}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Step 5 Summary */}
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Step 5: Contact Information</h4>
                                    <div className="space-y-1 text-sm text-gray-700">
                                        <p><span className="font-medium">First Name:</span> {firstName}</p>
                                        <p><span className="font-medium">Last Name:</span> {lastName}</p>
                                        <p><span className="font-medium">Phone:</span> {phone}</p>
                                        <p><span className="font-medium">Email:</span> {email}</p>
                                        <p><span className="font-medium">Subscribe to Updates:</span> {subscribeUpdates ? 'Yes' : 'No'}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex gap-4 mt-6">
                            <button
                                type="button"
                                onClick={handleBackToStep4}
                                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={handleStep5Submit}
                                className="flex-1 py-3 px-4 bg-[#7800B0] text-white rounded-lg font-medium hover:bg-[#5a008c] transition"
                            >
                                Get my offers
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- STEP 6: Success ---
    if (currentStep === 6 && (selectedOption === 'trade' || selectedOption === 'sell' || selectedOption === 'value')) {
        return (
            <div className="bg-gray-50 min-h-screen py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md sm:max-w-lg md:max-w-2xl lg:max-w-3xl mx-auto text-center">
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h1 className="text-2xl font-bold text-[#7800B0] mb-4">Thank you! Your request has been submitted. </h1>
                        <p className="text-sm text-gray-700 mb-6">
                            Our team will reach out shortly with your instant cash offer.
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                type="button"
                                onClick={() => setCurrentStep(1)}
                                className="py-2 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Fallback
    return <div>Loading...</div>;
};

export default CarIntentSelector;