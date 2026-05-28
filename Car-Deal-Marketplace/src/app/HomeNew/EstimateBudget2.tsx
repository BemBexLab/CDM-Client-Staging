"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const inputClassName =
    "h-[54px] w-full rounded-full border-0 bg-white px-5 text-[17px] text-[#313131] outline-none appearance-none sm:h-[58px] sm:px-6 sm:text-[18px] lg:h-[62px] lg:px-7 lg:text-[19px]";

function Chevron() {
    return (
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M6 9L12 15L18 9"
                stroke="#202020"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function EstimateBudget2() {
    const [vehiclePrice, setVehiclePrice] = useState("$27,500");
    const [downPayment, setDownPayment] = useState("$2,350");
    const [loanTerm, setLoanTerm] = useState(60);
    const [creditScore, setCreditScore] = useState("Good");
    const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);
    const [apr, setApr] = useState(9.79);
    const [aprInput, setAprInput] = useState("9.79");
    const [postCode, setPostCode] = useState("");
    const [taxAmount, setTaxAmount] = useState(0);
    const [loadingTax, setLoadingTax] = useState(false);
    const [taxError, setTaxError] = useState<string | null>(null);

    const parseCurrency = (value: string) => {
        if (!value) return 0;
        const parsedValue = parseFloat(value.replace(/[^0-9.-]+/g, ""));
        return Number.isFinite(parsedValue) ? parsedValue : 0;
    };

    const aprMap: Record<string, number> = {
        Rebuilding: 18.44,
        Fair: 12.5,
        Good: 9.79,
        Excellent: 6.5,
    };

    useEffect(() => {
        const mappedApr = aprMap[creditScore] ?? 9.79;
        setApr(mappedApr);
        setAprInput(String(mappedApr));
    }, [creditScore]);

    useEffect(() => {
        const effectiveApr = parseFloat(aprInput) || 0;
        setApr(effectiveApr);

        const price = parseCurrency(vehiclePrice);
        const down = parseCurrency(downPayment);
        const priceWithTax = price + (taxAmount || 0);
        const principal = Math.max(0, priceWithTax - down);
        const months = Number(loanTerm) || 60;

        if (principal <= 0 || months <= 0) {
            setMonthlyPayment(0);
            return;
        }

        const monthlyRate = effectiveApr / 100 / 12;
        const payment =
            monthlyRate === 0
                ? principal / months
                : (principal * monthlyRate) /
                (1 - Math.pow(1 + monthlyRate, -months));

        setMonthlyPayment(Math.round(payment));
    }, [aprInput, downPayment, loanTerm, taxAmount, vehiclePrice]);

    useEffect(() => {
        const fetchTax = async () => {
            const zip = postCode.trim();
            if (!zip || zip.length < 5) {
                setTaxAmount(0);
                setTaxError(null);
                return;
            }

            const price = parseCurrency(vehiclePrice);
            if (price <= 0) {
                setTaxAmount(0);
                return;
            }

            const apiKey = process.env.NEXT_PUBLIC_API_NINJAS_KEY || "";
            if (!apiKey) {
                setTaxError("Missing API key (set NEXT_PUBLIC_API_NINJAS_KEY)");
                setTaxAmount(0);
                return;
            }

            setLoadingTax(true);
            setTaxError(null);

            try {
                const url = `https://api.api-ninjas.com/v1/salestaxcalculator?zip_code=${encodeURIComponent(zip)}&amount=${encodeURIComponent(String(price))}`;
                const response = await fetch(url, {
                    headers: { "X-Api-Key": apiKey },
                });

                if (!response.ok) {
                    throw new Error(`${response.status} ${response.statusText}`);
                }

                const data = await response.json();

                if (!Array.isArray(data) || !data[0]) {
                    setTaxAmount(0);
                    setTaxError("Unexpected tax response");
                    return;
                }

                const item = data[0] as {
                    total_tax?: number;
                    state_tax?: number;
                    state_rate?: number;
                };

                let tax = 0;
                if (typeof item.total_tax === "number") tax = item.total_tax;
                else if (typeof item.state_tax === "number") tax = item.state_tax;
                else if (typeof item.state_rate === "number") {
                    tax = Math.round(item.state_rate * price * 100) / 100;
                }

                setTaxAmount(Number(tax || 0));
            } catch (error) {
                setTaxError(
                    error instanceof Error ? error.message : "Unable to calculate tax",
                );
                setTaxAmount(0);
            } finally {
                setLoadingTax(false);
            }
        };

        fetchTax();
    }, [postCode, vehiclePrice]);

    const formattedMonthlyPayment =
        monthlyPayment == null
            ? "$0"
            : new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
            }).format(monthlyPayment);

    const formattedTax = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(taxAmount);

    const formattedTotalPrice = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(parseCurrency(vehiclePrice) + (taxAmount || 0));

    return (
        <section className="overflow-hidden bg-white py-14 sm:py-16 lg:py-24">
            <div className="mx-auto max-w-[1920px]">
                <div className="px-6 text-center sm:px-10 lg:px-12">
                    <h2 className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-[#26272B] sm:text-[48px] lg:text-[62px] xl:text-[66px]">
                        Estimate Your Budget
                    </h2>
                    <div className="mx-auto mt-4 h-[4px] w-[150px] rounded-full bg-[#8710C0] sm:w-[190px] lg:mt-5 lg:w-[250px]" />
                    <p className="mx-auto mt-4 max-w-[760px] text-[16px] leading-[1.45] text-[#6A666E] sm:text-[18px] lg:mt-5 lg:text-[21px]">
                        Then get personalized rates with no impact on your credit score
                    </p>
                </div>

                <div className="mt-10 flex flex-col items-center gap-8 sm:gap-10 lg:mt-14 lg:flex-row lg:items-center lg:gap-0 xl:mt-16">
                    <div className="relative z-10 flex w-full justify-center lg:min-h-[640px] lg:flex-[0_0_51%] lg:items-center lg:justify-start xl:min-h-[690px]">
                        <div className="relative h-[190px] w-[340px] max-w-none sm:h-[250px] sm:w-[470px] md:h-[320px] md:w-[620px] lg:absolute lg:left-[-350px] lg:top-1/2 lg:h-[540px] lg:w-[1100px] lg:-translate-y-1/2 xl:left-[-440px] xl:top-1/2 xl:h-[640px] xl:w-[1260px] xl:-translate-y-1/2 2xl:left-[-480px] 2xl:top-1/2 2xl:h-[690px] 2xl:w-[1360px] 2xl:-translate-y-1/2">
                            <Image
                                src="/Home/image1.webp"
                                alt="Top view car"
                                fill
                                priority
                                className="object-contain object-left"
                                sizes="(min-width: 1536px) 1280px, (min-width: 1280px) 1180px, (min-width: 1024px) 1020px, 100vw"
                            />
                        </div>
                    </div>

                    <div className="relative z-20 min-w-0 w-full px-4 sm:px-8 lg:flex-[0_0_49%] lg:px-0 lg:pr-10 xl:pr-16 2xl:pr-24">
                        <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[24px] bg-[#F1E3F8] px-4 py-5 sm:px-6 sm:py-7 md:px-8 md:py-8 lg:mr-0 lg:max-w-none lg:rounded-[28px] lg:px-[68px] lg:py-[44px] xl:px-[70px] xl:py-[46px]">
                            <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 lg:gap-x-7 lg:gap-y-5">
                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Vehicle price
                                    </label>
                                    <input
                                        type="text"
                                        value={vehiclePrice}
                                        onChange={(event) => setVehiclePrice(event.target.value)}
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Est. down payment
                                    </label>
                                    <input
                                        type="text"
                                        value={downPayment}
                                        onChange={(event) => setDownPayment(event.target.value)}
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Loan term
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={loanTerm}
                                            onChange={(event) =>
                                                setLoanTerm(Number(event.target.value))
                                            }
                                            className={`${inputClassName} pr-14`}
                                        >
                                            <option value={36}>36 months</option>
                                            <option value={48}>48 months</option>
                                            <option value={60}>60 months</option>
                                            <option value={72}>72 months</option>
                                        </select>
                                        <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 sm:right-6">
                                            <Chevron />
                                        </span>
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Credit score
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={creditScore}
                                            onChange={(event) => setCreditScore(event.target.value)}
                                            className={`${inputClassName} pr-14`}
                                        >
                                            <option value="Rebuilding">Rebuilding &lt;640</option>
                                            <option value="Fair">Fair 641-699</option>
                                            <option value="Good">Good 700-749</option>
                                            <option value="Excellent">Excellent 750-850</option>
                                        </select>
                                        <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 sm:right-6">
                                            <Chevron />
                                        </span>
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Estimated APR
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={aprInput}
                                        onChange={(event) => setAprInput(event.target.value)}
                                        className={inputClassName}
                                    />
                                </div>

                                <div className="min-w-0">
                                    <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                                        Postcode
                                    </label>
                                    <input
                                        type="text"
                                        value={postCode}
                                        onChange={(event) =>
                                            setPostCode(event.target.value.toUpperCase())
                                        }
                                        placeholder="90210"
                                        className={inputClassName}
                                    />
                                </div>
                            </div>

                            <div className="mt-8 flex flex-col gap-1 sm:mt-10 sm:gap-2 lg:mt-16 lg:flex-row lg:items-end lg:gap-2">
                                <div className="text-[58px] font-semibold leading-[0.9] tracking-[-0.07em] text-[#8302BF] sm:text-[78px] lg:text-[132px] xl:text-[148px]">
                                    {formattedMonthlyPayment}
                                </div>
                                <div className="text-[16px] text-[#68646C] sm:pb-1 sm:text-[18px] lg:pb-[18px] lg:text-[19px]">
                                    with {apr.toFixed(2)}% APR
                                </div>
                            </div>

                            <div className="mt-4 space-y-2 text-[15px] text-[#68646C] sm:text-[17px]">
                                <p>
                                    {loadingTax
                                        ? "Calculating tax..."
                                        : taxError
                                            ? `Tax lookup error: ${taxError}`
                                            : `Tax: ${formattedTax}`}
                                </p>
                                <p>Total price: {formattedTotalPrice}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}