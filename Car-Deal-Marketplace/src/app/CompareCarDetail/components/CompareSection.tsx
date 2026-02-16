"use client";

import React, { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

interface Vehicle {
  id: number;
  year: number;
  make: string;
  model: string;
  price: number;
  msrpText?: string;
  trims: string[];
  image: string;
  selectedTrim: string;
  yearsProduced: string;
  averagePrice: string;
  listings: number;
}

const vehiclesData: Vehicle[] = [
  {
    id: 1,
    year: 2025,
    make: "Volkswagen",
    model: "Jetta",
    price: 22495,
    msrpText: "MSRP",
    trims: ["S FWD", "SE FWD", "SEL FWD"],
    image: "/Rectangle 30.svg",
    selectedTrim: "S FWD",
    yearsProduced: "1980-Present",
    averagePrice: "$14,506",
    listings: 9191,
  },
  {
    id: 2,
    year: 2025,
    make: "Toyota",
    model: "Camry",
    price: 28700,
    msrpText: "MSRP",
    trims: ["LE FWD", "XLE FWD", "SE FWD"],
    image: "/Rectangle 30.svg",
    selectedTrim: "LE FWD",
    yearsProduced: "1983-Present",
    averagePrice: "$20,619",
    listings: 9058,
  },
];

// Ratings & Reviews Data Structure
const ratingsReviewsData = [
  {
    label: "User reviews",
    values: [
      {
        stars: 5,
        rating: 4.4,
        linkText: "See Reviews",
        linkHref: "#",
      },
      {
        stars: 5,
        rating: 4.3,
        linkText: "See Review",
        linkHref: "#",
      },
    ],
  },
  {
    label: "Expert reviews",
    values: [
      {
        scoreText: "7.3 out of 10",
        linkText: "Read Full Review",
        linkHref: "#",
      },
      {
        scoreText: "8.0 out of 10",
        linkText: "Read Full Review",
        linkHref: "#",
      },
    ],
  },
  {
    label: "Pros & cons",
    values: [
      {
        pros: ["Fuel-efficient", "Fun to drive", "Spacious"],
        cons: [
          "Frustrating controls",
          "No hybrid option",
          "All-wheel drive is not available",
        ],
      },
      {
        pros: [
          "Fuel-efficient",
          "Competitively priced",
          "All-wheel drive available on every trim",
        ],
        cons: ["Noisy engine", "Finicky voice assistant"],
      },
    ],
  },
  {
    label: "Summary",
    values: [
      {
        paragraphs: [
          "At a base price under $23,500, the 2025 Volkswagen Jetta offers plenty of passenger space, a large trunk, and a fuel-efficient engine with plenty of zip. This year, Volkswagen tweaks this compact sedan’s styling, improves the interior, upgrades the handling, and adds more standard technology. Driving enthusiasts will appreciate the affordable Sport trim and the continued existence of the Volkswagen Jetta GLI, which still offers a manual transmission. This review is based on our experience with the Jetta SEL, which looks and feels more upscale than its price.",
          "Verdict: While the changes to the 2025 VW Jetta are appealing, some are missteps, such as the touch-sensing climate control system interface. Also, the Jetta isn’t a leader in its segment regarding safety ratings. Nevertheless, its sensible German design and engineering shine through, giving it a distinctive driving experience unlike other compact cars.",
        ],
      },
      {
        paragraphs: [
          "The Camry is a perennial favorite among families. It’s earned its popularity, with a reputation for reliability and safety, but it also hasn’t had as many competitors to contend with as its crossover siblings have. The few rivals it does have are all either new or recently refreshed, and now, the same can be said of the Camry. For 2025 it debuts a new look, new features, and a new hybrid powertrain, and it sets a new baseline standard for the high-selling midsize sedan.",
          "Verdict: Toyota knows its audience. The new 2025 Toyota Camry gives the people what they want, with up-to-date styling and tech, a strong value proposition helped along by excellent fuel economy, and, most importantly, no fatal flaws that might push a brand loyalist out of their comfort zone.",
        ],
      },
    ],
  },
  {
    label: "Video",
    values: [
      {
        content: "No video found",
      },
      {
        content: (
          <a href="#" className="block mx-auto w-[320px]">
            <img
              src="/image 36.svg"
              alt="2025 Camry Video"
              className="rounded-lg mx-auto"
            />
          </a>
        ),
      },
    ],
  },
];

// const featuresData = [
//   {
//     group: "Engine",
//     rows: [
//       { label: "Engine", values: ["1.5L 158 hp I4", "2.5L 225 hp I4 Hybrid"], isHeader: true },
//       { label: "Drive Train", values: ["FWD", "FWD"] },
//       { label: "Seating Capacity", values: ["5", "5"] },
//       { label: "EV Battery Capacity", values: ["---", "101 kWh"] },
//       { label: "MPG City", values: ["29", "53"] },
//       { label: "MPG Highway", values: ["39", "50"] },
//       { label: "MPG City", values: ["29", "53"] },
//     ],
//   },
//   {
//     group: "Engine",
//     rows: [
//       { label: "Engine Name", values: ["1.5L 158 hp I4", "2.5L 225 hp I4 Hybrid"], isHeader: true },
//       { label: "Drivetrain", values: ["FWD", "FWD"] },
//     ],
//   },
//   {
//     group: "Fuel Economy",
//     rows: [
//       { label: "EV Battery Capacity", values: ["---", "101 kWh"] },
//       { label: "MPG City", values: ["29", "53"] },
//       { label: "MPG Highway", values: ["39", "50"] },
//     ],
//   },
//   {
//     group: "Interior",
//     rows: [{ label: "Seating Capacity", values: ["5", "5"] }],
//   },
//   {
//     group: "Safety",
//     rows: [
//       { label: "Front Crash Overall", values: ["4", "5"] },
//       { label: "Side Crash Overall", values: ["5", "5"] },
//     ],
//   },
//   {
//     group: "Dimensions & Capacity",
//     rows: [
//       { label: "Cargo Space", values: ["141 cu ft", "151 cu ft"] },
//       { label: "Curb Weight", values: ["3012 lbs", "3450 lbs"] },
//       { label: "Height", values: ["57.7 in", "58.9 in"] },
//       { label: "Length", values: ["186.5 in", "193.5 in"] },
//       { label: "Width", values: ["80.2 in", "72.4 in"] },
//       { label: "Wheelbase", values: ["105.7 in", "111.2 in"] },
//       { label: "Maximum Payload", values: ["893 lbs", "925 lbs"] },
//       { label: "Number of doors", values: ["4", "4"], isLastRow: true },
//     ],
//   },
// ];

export default function VehicleCompare() {
  const [vehicles, setVehicles] = useState(vehiclesData);

  const handleTrimChange = (id: number, trim: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selectedTrim: trim } : v))
    );
  };

  return (
    <div className="max-w-[1350px] mx-auto space-y-14 mt-24">
      {/* Vehicle Cards */}
<div className="flex gap-6 rounded-xl p-8 flex-wrap">
  <div className="flex gap-8 flex-1 bg-[#EFE3F5] rounded-2xl items-center justify-center p-8 w-full md:w-auto">
    <div className="flex w-full  flex-col md:flex-row gap-6 md:gap-10 relative">
      {/* Left Card */}
      <div className="flex flex-col rounded-lg w-full md:max-w-[620px]">
        <img
          src={vehicles[0].image}
          alt={`${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`}
          className="rounded-lg object-cover max-h-full w-full"
        />
        <div className="mt-6 flex items-center justify-between">
          <h3 className="font-bold text-gray-900 text-sm md:text-lg leading-tight">
            {vehicles[0].year} {vehicles[0].make} {vehicles[0].model}
          </h3>
          <div className="text-[#7800B0] font-semibold text-sm md:text-lg flex items-baseline gap-1">
            ${vehicles[0].price.toLocaleString()}
            <span className="text-xs font-normal text-black mt-[4px]">
              MSRP
            </span>
          </div>
        </div>

        <div className="mt-3 sm:flex items-center justify-between">
          <div className="relative w-full sm:w-80 md:w-70">
  <select
    className="rounded-full bg-white border border-gray-300 px-5 py-3 text-base text-gray-500 w-full cursor-pointer focus:outline-none pr-10 appearance-none"
    value={vehicles[0].selectedTrim}
    onChange={(e) => handleTrimChange(vehicles[0].id, e.target.value)}
  >
    {vehicles[0].trims.map((trim) => (
      <option key={trim} value={trim}>
        {trim}
      </option>
    ))}
  </select>

  {/* Dropdown Icon */}
  <FaChevronDown
    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
    size={15}
  />
</div>

          <button className="text-sm font-semibold text-gray-800 underline hover:text-black">
            Over View
          </button>
        </div>

        <div className="mt-6 flex gap-4">
          <button className="bg-[#7800B0] text-white rounded-full px-2 py-1 md:px-4 md:py-2 text-base font-normal border border-[#7800B0] hover:bg-transparent hover:text-[#7800B0] transition duration-300">
            Change Vehicle
          </button>
          <button className="border border-[#7800B0] text-[#7800B0] rounded-full px-2 py-1 md:px-4 md:py-2 text-base font-normal hover:bg-[#7800B0] hover:text-white transition duration-300">
            Shop Now
          </button>
        </div>
      </div>

      {/* Vertical Line - Hide on smaller screens */}
      <div className="absolute left-1/2 transform -translate-x-1/2 h-[98%] w-[1px] bg-black hidden md:block" />

      {/* Right Card */}
      <div className="flex flex-col rounded-lg w-full md:max-w-[620px] mt-6 md:mt-0">
        <img
          src={vehicles[1].image}
          alt={`${vehicles[1].year} ${vehicles[1].make} ${vehicles[1].model}`}
          className="rounded-lg object-cover max-h-full w-full"
        />
        <div className="mt-6 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 text-sm md:text-lg leading-tight">
            {vehicles[1].year} {vehicles[1].make} {vehicles[1].model}
          </h3>
          <div className="text-[#7800B0] font-semibold text-sm md:text-lg flex items-baseline gap-1">
            ${vehicles[1].price.toLocaleString()}
            <span className="text-xs font-normal text-gray-400 mt-[4px]">
              MSRP
            </span>
          </div>
        </div>

        <div className="mt-3 sm:flex items-center justify-between">
          <div className="relative">
            <div className="relative w-full sm:w-80 md:w-70">
  <select
    className="rounded-full bg-white border border-gray-300 px-5 py-3 text-base text-gray-500 w-full cursor-pointer focus:outline-none pr-10 appearance-none"
    value={vehicles[0].selectedTrim}
    onChange={(e) => handleTrimChange(vehicles[0].id, e.target.value)}
  >
    {vehicles[0].trims.map((trim) => (
      <option key={trim} value={trim}>
        {trim}
      </option>
    ))}
  </select>

  {/* Dropdown Icon */}
  <FaChevronDown
    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
    size={15}
  />
</div>

          </div>
          <button className="text-sm font-semibold text-gray-800 underline hover:text-black">
            Over View
          </button>
        </div>

        <div className="mt-6 flex gap-5">
          <button className="bg-[#7800B0] text-white rounded-full px-2 py-1 md:px-4 md:py-2 text-base font-normal border border-[#7800B0] hover:bg-transparent hover:text-[#7800B0] transition duration-300">
            Change Vehicle
          </button>
          <button className="border border-[#7800B0] text-[#7800B0] rounded-full px-2 py-1 md:px-4 md:py-2 text-base font-normal hover:bg-[#7800B0] hover:text-white transition duration-300">
            Shop Now
          </button>
        </div>
      </div>
    </div>
  </div>

  {/* Add Vehicle Box */}
  <div className="flex flex-col items-center justify-center bg-[#EFE3F5] rounded-xl w-32 cursor-pointer transition mt-6 md:mt-0">
    <button className="bg-[#7800B0] rounded-full w-14 h-14 flex items-center justify-center mb-3 text-white text-4xl leading-none hover:bg-transparent hover:text-[#7800B0] border-2 border-[#7800B0] transition duration-300">
      +
    </button>
    <span className="text-gray-900 text-base select-none">Add Vehicle</span>
  </div>
</div>

      {/* Compare EVs Table */}
      <div className="rounded-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-5">Compare EVs</h2>

        {/* 1. Wrap in an overflow-hidden rounded container */}
        <div className="overflow-hidden rounded-2xl border border-gray-300">
          <table className="w-full border-collapse text-base">
            <tbody>
              <tr className="bg-purple-100">
                <td className="font-semibold py-2 px-3 md:py-3 md:px-6 border-t text-black border-purple-200 max-sm:text-[14px]">
                  Years produced
                </td>
                {vehicles.map((v) => (
                  <td
                    key={v.id}
                    className="text-center py-2 px-4 md:py-3 md:px-8 border-t border-l text-black border-purple-200 max-sm:text-[14px]"
                  >
                    {v.yearsProduced}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-normal text-black py-2 px-3 md:py-3 md:px-6 border-t border-purple-200 max-sm:text-[14px]">
                  MSRP
                </td>
                {vehicles.map((v) => (
                  <td
                    key={v.id}
                    className="text-center text-black py-2 px-4 md:py-3 md:px-8 border-t border-l border-purple-200 max-sm:text-[14px]"
                  >
                    ${v.price.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="bg-purple-100">
                <td className="font-normal text-black py-2 px-3 md:py-3 md:px-6 border-t border-purple-200 max-sm:text-[14px]">
                  Average price
                </td>
                {vehicles.map((v) => (
                  <td
                    key={v.id}
                    className="text-center text-black py-2 px-4 md:py-3 md:px-8 border-t border-l border-purple-200 max-sm:text-[14px]"
                  >
                    {v.averagePrice}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="font-normal text-black py-2 px-3 md:py-3 md:px-6 border-t border-b border-purple-200 max-sm:text-[14px]">
                  Listings
                </td>
                {vehicles.map((v, idx) => (
                  <td
                    key={v.id}
                    className={`
                text-center py-2 px-4 md:py-3 md:px-8
                border-t text-black border-b border-l border-purple-200 max-sm:text-[14px]
                ${
                  idx === vehicles.length - 1
                    ? "border-r border-purple-200"
                    : ""
                }
              `}
                  >
                    {v.listings}
                    <br />
                    <a
                      href="#"
                      className="text-[#7800B0] text-sm underline hover:text-purple-800 max-sm:text-[14px]"
                    >
                      Shop all listing
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      {/* Ratings & Reviews Section */}
<div className="w-full p-4 md:p-8">
  <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 md:mb-5">
    Ratings & Reviews
  </h2>
  <div className="overflow-hidden rounded-lg md:rounded-2xl bg-[#EFE3F5] border-[1px] border-[#DADADA]">
    {/* Mobile view (stacked cards) */}
    <div className="md:hidden space-y-3 p-3">
      {ratingsReviewsData.map(({ label, values }, rowIndex) => (
        <div 
          key={label}
          className={`rounded-lg overflow-hidden ${rowIndex % 2 === 1 ? "bg-white" : "bg-[#EFE3F5]"}`}
        >
          <div className="font-semibold text-gray-800 p-3 border-b border-[#DADADA]">
            {label}
          </div>
          
          <div className="space-y-3 p-3">
            {values.map((val, idx) => (
              <div 
                key={idx}
                className="w-full p-3 bg-white rounded-lg border border-[#DADADA]"
              >
                {/* Render content based on label */}
                
                {/* User reviews */}
                {"stars" in val && (
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2 justify-center">
                      <span className="text-[#FFD600] text-lg">
                        ★★★★★
                      </span>
                      <span className="font-semibold text-base text-gray-800">
                        {val.rating}
                      </span>
                    </div>
                    <a
                      href={val.linkHref}
                      className="text-[#7800B0] text-xs underline"
                    >
                      {val.linkText}
                    </a>
                  </div>
                )}

                {/* Expert reviews */}
                {"scoreText" in val && (
                  <>
                    <div className="font-semibold text-gray-800 text-sm">
                      {val.scoreText}
                    </div>
                    <a
                      href={val.linkHref}
                      className="text-[#7800B0] text-xs underline font-normal"
                    >
                      {val.linkText}
                    </a>
                  </>
                )}

                {/* Pros & cons */}
                {"pros" in val && (
                  <>
                    <div className="font-semibold text-black text-sm">Pros</div>
                    <ul className="ml-0 mt-1 text-gray-700 text-xs list-none">
                      {val.pros.slice(0, 2).map((pro, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-green-500 text-sm mt-0.5">
                            ●
                          </span>{" "}
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="font-semibold text-black text-sm mt-2">
                      Cons
                    </div>
                    <ul className="ml-0 mt-1 text-gray-700 text-xs list-none">
                      {val.cons.slice(0, 2).map((con, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-yellow-600 text-sm mt-0.5">
                            ⦻
                          </span>{" "}
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {/* Summary */}
                {"paragraphs" in val && (
                  <>
                    {val.paragraphs.slice(0, 1).map((para, i) => (
                      <p
                        key={i}
                        className="mb-1 text-left text-gray-800 text-xs line-clamp-3"
                      >
                        {para}
                      </p>
                    ))}
                  </>
                )}

                {/* Video */}
                {"content" in val && (
                  <div className="scale-90 origin-center">
                    {val.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Desktop/tablet view (table) */}
    <table className="hidden md:table w-full text-sm lg:text-base border-separate border-spacing-0">
      <tbody>
        {/* Empty first row for spacing alignment */}
        <tr>
          <td className="w-1/5"></td>
          <td className="w-2/5"></td>
          <td className="w-2/5"></td>
        </tr>

        {ratingsReviewsData.map(({ label, values }, rowIndex) => (
          <tr
            key={label}
            className={rowIndex % 2 === 1 ? "bg-white" : ""}
          >
            <td className="py-3 lg:py-4 px-3 lg:px-4 font-semibold text-gray-800 text-left align-top">
              {label}
            </td>

            {values.map((val, idx) => (
              <td
                key={idx}
                className={`py-3 lg:py-4 px-3 lg:px-4 text-center align-top border-l-[1px] border-r-[1px] border-[#DADADA] ${
                  idx === values.length - 1 ? "border-r" : ""
                }`}
              >
                {/* Render content based on label */}

                {/* User reviews */}
                {"stars" in val && (
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-2 justify-center">
                      <span className="text-[#FFD600] text-lg lg:text-xl">
                        ★★★★★
                      </span>
                      <span className="font-semibold text-base lg:text-lg text-gray-800">
                        {val.rating}
                      </span>
                    </div>
                    <a
                      href={val.linkHref}
                      className="text-[#7800B0] text-xs lg:text-sm underline"
                    >
                      {val.linkText}
                    </a>
                  </div>
                )}

                {/* Expert reviews */}
                {"scoreText" in val && (
                  <>
                    <div className="font-semibold text-gray-800 text-sm lg:text-base">
                      {val.scoreText}
                    </div>
                    <a
                      href={val.linkHref}
                      className="text-[#7800B0] text-xs lg:text-sm underline font-normal"
                    >
                      {val.linkText}
                    </a>
                  </>
                )}

                {/* Pros & cons */}
                {"pros" in val && (
                  <>
                    <div className="font-semibold text-black text-sm lg:text-base">Pros</div>
                    <ul className="ml-0 mt-1 text-gray-700 text-xs lg:text-sm list-none">
                      {val.pros.map((pro, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-green-500 text-sm lg:text-lg">
                            ●
                          </span>{" "}
                          {pro}
                        </li>
                      ))}
                    </ul>
                    <div className="font-semibold text-black text-sm lg:text-base mt-2 lg:mt-3">
                      Cons
                    </div>
                    <ul className="ml-0 mt-1 text-gray-700 text-xs lg:text-sm list-none">
                      {val.cons.map((con, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-yellow-600 text-sm lg:text-lg">
                            ⦻
                          </span>{" "}
                          {con}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {/* Summary */}
                {"paragraphs" in val && (
                  <>
                    {val.paragraphs.map((para, i) => (
                      <p
                        key={i}
                        className="mb-2 lg:mb-3 text-left text-gray-800 text-xs lg:text-sm"
                      >
                        {para}
                      </p>
                    ))}
                  </>
                )}

                {/* Video */}
                {"content" in val && <>{val.content}</>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
    </div>
  );
}
