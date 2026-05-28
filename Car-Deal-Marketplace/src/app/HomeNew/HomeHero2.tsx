"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FaChevronDown } from "react-icons/fa";
import { fetchAllListings } from "@/lib/api";

const fieldClassName =
    "w-full rounded-[24px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(241,233,248,0.82))] px-5 py-3.5 pr-14 text-left text-[1rem] font-medium text-[#2F2B35] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_18px_34px_rgba(88,63,117,0.12)] backdrop-blur-xl transition duration-200 placeholder:text-[#8D8793] focus:outline-none";

const inputClassName =
    "w-full rounded-[24px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.88),rgba(245,240,250,0.72))] px-5 py-3.5 text-[1rem] font-medium text-[#2F2B35] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_14px_28px_rgba(88,63,117,0.10)] backdrop-blur-xl transition duration-200 placeholder:text-[#8D8793] focus:border-[#A53BEA] focus:outline-none focus:ring-4 focus:ring-[#B15AF0]/20";

const chevronWrapClassName =
    "pointer-events-none absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(244,237,249,0.88))] text-[#2F2B35] shadow-[0_10px_22px_rgba(88,63,117,0.12)] backdrop-blur-md";

const US_STATES = [
    "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
    "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
    "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
    "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
    "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

type CustomSelectProps = {
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder: string;
    disabled?: boolean;
    emptyLabel?: string;
};

function CustomSelect({
    value,
    onChange,
    options,
    placeholder,
    disabled = false,
    emptyLabel = "No options",
}: CustomSelectProps) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    const displayValue = value || placeholder;
    const hasOptions = options.length > 0;

    return (
        <div ref={wrapperRef} className="relative w-full">
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setOpen((prev) => !prev)}
                className={`${fieldClassName} ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    } ${open ? "border-[#A53BEA] ring-4 ring-[#B15AF0]/20" : ""}`}
            >
                <span className={value ? "text-[#2F2B35]" : "text-[#6B6671]"}>
                    {displayValue}
                </span>
                <span className={chevronWrapClassName}>
                    <FaChevronDown
                        size={13}
                        className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                </span>
            </button>

            {open ? (
                <div className="absolute left-0 right-0 z-30 mt-3 overflow-hidden rounded-[24px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(241,233,248,0.94))] p-2 shadow-[0_24px_48px_rgba(56,25,87,0.22)] ring-1 ring-[#C98AF4]/25 backdrop-blur-2xl">
                    {hasOptions ? (
                        <div className="max-h-60 overflow-y-auto rounded-[18px]">
                            {options.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => {
                                        onChange(option);
                                        setOpen(false);
                                    }}
                                    className={`block w-full rounded-[16px] px-4 py-3 text-left text-sm font-medium transition ${option === value
                                            ? "bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white shadow-[0_10px_22px_rgba(126,5,192,0.28)]"
                                            : "text-[#2F2B35] hover:bg-white/85"
                                        }`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-[16px] px-4 py-3 text-sm font-medium text-[#6B6671]">
                            {emptyLabel}
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    );
}

export default function HomeHero2() {
    const [activeTab, setActiveTab] = useState<"Buy" | "Sell/Trades">("Buy");
    const [allListings, setAllListings] = useState<any[]>([]);
    const [makes, setMakes] = useState<string[]>([]);
    const [models, setModels] = useState<string[]>([]);
    const [selectedMake, setSelectedMake] = useState<string>("");
    const [selectedModel, setSelectedModel] = useState<string>("");
    const [selectedCondition, setSelectedCondition] = useState<string>("");
    const [sellZip, setSellZip] = useState<string>("");
    const [sellPlateOrVin, setSellPlateOrVin] = useState<string>("");
    const [sellState, setSellState] = useState<string>("");
    const [loadingMakes, setLoadingMakes] = useState(false);
    const [makesError, setMakesError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        let mounted = true;
        setLoadingMakes(true);

        fetchAllListings()
            .then((res) => {
                const list = Array.isArray(res)
                    ? res
                    : Array.isArray((res as any)?.data)
                        ? (res as any).data
                        : [];

                if (!mounted) return;
                setAllListings(list);
                setMakes(
                    Array.from(new Set(list.map((l: any) => l.make).filter(Boolean))).sort() as string[]
                );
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

    const displayedMakes = useMemo(() => {
        const allMakes = Array.from(
            new Set(allListings.map((l: any) => l.make).filter(Boolean))
        ).sort();

        if (!selectedCondition) return allMakes.length ? allMakes : makes;

        const cond = String(selectedCondition).toLowerCase();
        return Array.from(
            new Set(
                allListings
                    .filter((l: any) => {
                        const listingCond = l?.condition
                            ? String(l.condition).toLowerCase().trim()
                            : "";
                        return listingCond === cond;
                    })
                    .map((l: any) => l.make)
                    .filter(Boolean)
            )
        ).sort();
    }, [selectedCondition, allListings, makes]);

    useEffect(() => {
        if (!selectedMake) {
            setModels([]);
            return;
        }

        const nextModels = Array.from(
            new Set(
                allListings
                    .filter((l: any) => {
                        if (l.make !== selectedMake) return false;
                        if (selectedCondition) {
                            const listingCond = l?.condition
                                ? String(l.condition).toLowerCase().trim()
                                : "";
                            return listingCond === String(selectedCondition).toLowerCase();
                        }
                        return true;
                    })
                    .map((l: any) => l.model)
                    .filter(Boolean)
            )
        ).sort();

        setModels(nextModels);
    }, [selectedMake, selectedCondition, allListings]);

    const handleGetOffers = () => {
        if (activeTab === "Sell/Trades") {
            const params = new URLSearchParams();
            params.set("option", "trade");
            params.set("step", "2");
            if (sellState) params.set("state", sellState);
            if (sellPlateOrVin) params.set("plateOrVin", sellPlateOrVin);
            if (sellZip) params.set("zipCode", sellZip);
            router.push(`/SellMyCar?${params.toString()}`);
            return;
        }

        const params = new URLSearchParams();
        if (selectedMake) params.set("make", selectedMake);
        if (selectedModel) params.set("model", selectedModel);
        if (selectedCondition) params.set("condition", selectedCondition);

        const query = params.toString();
        if (selectedCondition === "Used") {
            router.push(query ? `/UsedCar?${query}#listings` : "/UsedCar#listings");
            return;
        }
        if (selectedCondition === "New") {
            router.push(query ? `/NewCar?${query}#listings` : "/NewCar#listings");
            return;
        }

        router.push(query ? `/AllCars?${query}` : "/AllCars");
    };

    return (
        <section className="relative overflow-hidden bg-white pb-10 lg:pb-16">
            <div className="absolute inset-x-0 top-0 h-[430px] bg-[#F3E8F8] lg:hidden" />
            <div className="absolute inset-x-0 top-0 hidden h-[462px] lg:block">
                <div className="flex h-full w-full">
                    <div className="w-[72%] bg-[#F3E8F8]" />
                    <div className="w-[28%] bg-[#8400C6]" />
                </div>
            </div>

            <div className="relative z-10 mx-auto max-w-[1440px] px-5 pt-8 sm:px-8 lg:px-10 lg:pt-6">
                <div className="relative flex min-h-[820px] flex-col md:min-h-[900px] lg:block lg:min-h-[680px] xl:min-h-[640px]">
                    <div className="order-1 max-w-[900px] pt-6 sm:pt-8 lg:max-w-[620px] lg:pt-16 xl:max-w-[900px]">
                        <div className="border-l-4 border-[#8400C6] pl-4 sm:pl-5">
                            <h1 className="text-4xl font-semibold leading-[1.06] tracking-[-0.05em] text-[#292830] sm:text-5xl md:text-6xl lg:text-5xl xl:text-7xl">
                                Your Car Deserve Best Price
                            </h1>
                            <p className="mt-3 max-w-full text-base leading-7 text-[#706B74] sm:text-lg md:text-xl lg:max-w-[560px] lg:text-lg xl:max-w-full xl:text-xl">
                                Our smart marketplace connects you with trusted dealers and
                                buyers, helping you receive competitive offers for your vehicle.
                            </p>
                        </div>
                    </div>

                    <div className="pointer-events-none order-3 relative mx-auto mt-8 h-[280px] w-[560px] max-w-full sm:mt-10 sm:h-[390px] sm:w-[820px] md:h-[470px] md:w-[980px] lg:absolute lg:bottom-[-20px] lg:right-[-360px] lg:mt-0 lg:h-[560px] lg:w-[1180px] xl:right-[-730px] xl:bottom-[2px] xl:h-[860px] xl:w-[1780px]">
                        <Image
                            src="/heroimage.png"
                            alt="Silver luxury car"
                            fill
                            priority
                            className="object-contain object-right-bottom"
                            sizes="(min-width: 1280px) 1780px, (min-width: 1024px) 1180px, (min-width: 768px) 980px, (min-width: 640px) 820px, 560px"
                        />
                    </div>

                    <div className="order-2 relative z-20 mt-8 w-full max-w-[340px] sm:max-w-[430px] lg:absolute lg:left-0 lg:top-[278px] lg:mt-0 lg:max-w-[460px]">
                        <div className="rounded-[26px] border border-white/70 bg-white/80 p-5 shadow-[0_22px_60px_rgba(56,25,87,0.14)] backdrop-blur-xl">
                            <div className="mb-4 flex rounded-full border border-white/70 bg-white/55 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md">
                                <button
                                    type="button"
                                    className={`w-1/2 rounded-full py-2.5 text-sm font-medium transition ${activeTab === "Sell/Trades"
                                            ? "bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white shadow-[0_10px_24px_rgba(126,5,192,0.35)]"
                                            : "text-[#403B47]"
                                        }`}
                                    onClick={() => setActiveTab("Sell/Trades")}
                                >
                                    Sell/Trades
                                </button>
                                <button
                                    type="button"
                                    className={`w-1/2 rounded-full py-2.5 text-sm font-medium transition ${activeTab === "Buy"
                                            ? "bg-gradient-to-r from-[#7E05C0] to-[#970FE2] text-white shadow-[0_10px_24px_rgba(126,5,192,0.35)]"
                                            : "text-[#403B47]"
                                        }`}
                                    onClick={() => setActiveTab("Buy")}
                                >
                                    Buy
                                </button>
                            </div>

                            {activeTab === "Buy" ? (
                                <div className="space-y-3">
                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <div className="w-full">
                                            <CustomSelect
                                                value={selectedCondition}
                                                onChange={(value) => {
                                                    setSelectedCondition(value);
                                                    setSelectedMake("");
                                                    setSelectedModel("");
                                                }}
                                                options={["Used", "New"]}
                                                placeholder="Condition"
                                            />
                                        </div>

                                        <div className="w-full">
                                            <CustomSelect
                                                value={selectedMake}
                                                onChange={(value) => {
                                                    setSelectedMake(value);
                                                    setSelectedModel("");
                                                }}
                                                options={displayedMakes}
                                                placeholder={loadingMakes ? "Loading..." : "Make"}
                                                emptyLabel={makesError ? "Unable to load makes" : "No makes"}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <div className="w-full">
                                            <CustomSelect
                                                value={selectedModel}
                                                onChange={setSelectedModel}
                                                disabled={!selectedMake}
                                                options={models}
                                                placeholder="Model"
                                                emptyLabel={selectedMake ? "No models" : "Select a make first"}
                                            />
                                        </div>

                                        <div className="relative w-full">
                                            <input
                                                type="text"
                                                placeholder="Year"
                                                className={inputClassName}
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full">
                                        <button
                                            type="button"
                                            onClick={handleGetOffers}
                                            className="flex w-full items-center justify-center rounded-[24px] bg-gradient-to-r from-[#7E05C0] to-[#970FE2] px-4 py-3 text-center font-semibold text-white shadow-[0_16px_30px_rgba(126,5,192,0.32)] transition hover:brightness-105"
                                        >
                                            Search
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex flex-col gap-3">
                                        <div className="flex flex-col gap-3 sm:flex-row">
                                            <div className="w-full">
                                                <input
                                                    type="text"
                                                    placeholder="VIN or License Plate"
                                                    value={sellPlateOrVin}
                                                    onChange={(e) => setSellPlateOrVin(e.target.value)}
                                                    className={inputClassName}
                                                />
                                            </div>

                                            <div className="w-full">
                                                <CustomSelect
                                                    value={sellState}
                                                    onChange={setSellState}
                                                    options={US_STATES}
                                                    placeholder="State"
                                                />
                                            </div>
                                        </div>

                                        <div className="relative w-full">
                                            <input
                                                type="text"
                                                placeholder="Zip Code"
                                                value={sellZip}
                                                onChange={(e) => setSellZip(e.target.value)}
                                                className={inputClassName}
                                            />
                                        </div>
                                    </div>

                                    <div className="w-full">
                                        <button
                                            type="button"
                                            onClick={handleGetOffers}
                                            className="flex w-full items-center justify-center rounded-[24px] bg-gradient-to-r from-[#7E05C0] to-[#970FE2] px-4 py-3 text-center font-semibold text-white shadow-[0_16px_30px_rgba(126,5,192,0.32)] transition hover:brightness-105"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}