"use client"

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { AiFillStar } from "react-icons/ai";

const makeOptions = [
  "All makes (48510)",
  "Maserati (1)",
  "Jeep (1)",
  "Toyota (1)",
  "Nissan (1)",
];
const ratingOptions = [
  "5 stars (31720)",
  "4 stars (12450)",
  "3 stars (3200)",
  "2 stars (890)",
  "1 star (250)",
];

const reviews = [
  {
    id: 1,
    name: "Mike A",
    avatar: "/AllCars/Ellipse 20.svg",
    rating: 5.0,
    vehicle: "2019 Maserati Levante",
    make: "Maserati",
    date: "Jan 12, 2025",
    content:
      "This is the most underrated vehicle in the market today. Shame on all the YouTube car reviewers. This vehicle is a sleeper. Not only is it beautiful to look at, it drives so smooth and has lots of...",
  },
  {
    id: 2,
    name: "Anonymous",
    avatar: "/AllCars/Ellipse 20.svg",
    rating: 4.0,
    vehicle: "2006 Jeep Liberty",
    make: "Jeep",
    date: "Jun 8, 2024",
    content:
      "The 2006 Jeep Liberty excels with its strong off-road performance and robust build quality.",
  },
  {
    id: 3,
    name: "Jill S",
    avatar: "/AllCars/Ellipse 20.svg",
    rating: 1.0,
    vehicle: "2021 Toyota XLE AWD",
    make: "Toyota",
    date: "May 30, 2024",
    content:
      "This is the best car I have ever owned, hands down. In addition to the wealth of features that make my long commute easier, the gas mileage cannot be beat. I fill up once a week. It is smooth...",
  },
  {
    id: 4,
    name: "Anonymous",
    avatar: "/AllCars/Ellipse 20.svg",
    rating: 5.0,
    vehicle: "2017 Nissan Rogue",
    make: "Nissan",
    date: "Nov 20, 2023",
    content:
      "Awesome. Rides smooth, great features and user friendly! Worthwhile investment.",
  },
];

export default function ReviewsSection() {
  // State for dropdown menus
  const [makeDropdownOpen, setMakeDropdownOpen] = useState(false);
  const [ratingDropdownOpen, setRatingDropdownOpen] = useState(false);
  const [selectedMake, setSelectedMake] = useState(makeOptions[0]);
  const [selectedRating, setSelectedRating] = useState(ratingOptions[0]);

  // Refs for handling clicks outside dropdowns
  const makeDropdownRef = useRef<HTMLDivElement>(null);
  const ratingDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        makeDropdownRef.current &&
        !makeDropdownRef.current.contains(event.target as Node)
      ) {
        setMakeDropdownOpen(false);
      }
      if (
        ratingDropdownRef.current &&
        !ratingDropdownRef.current.contains(event.target as Node)
      ) {
        setRatingDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Extract selected make & rating
  const selectedMakePure = selectedMake === makeOptions[0] ? null : selectedMake.split(" ")[0];
  const selectedRatingNum =
    selectedRating === ratingOptions[0]
      ? null
      : Number(selectedRating.split(" ")[0]);

  // Filter reviews based on selections
  const filteredReviews = reviews.filter((review) => {
    const makeOk = !selectedMakePure || review.make === selectedMakePure;
    const ratingOk = !selectedRatingNum || Math.round(review.rating) === selectedRatingNum;
    return makeOk && ratingOk;
  });

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 mt-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Reviews</h1>
        <div className="w-16 h-1 bg-[#7800B0]"></div>
      </div>

      {/* Rating Banner */}
      <div className="bg-[#EFE3F5] rounded-3xl p-4 sm:p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-1 sm:p-3">
            <Image
              src="/AllCars/Star 16.svg"
              alt="Star"
              width={48}
              height={48}
              className="sm:w-[70px] sm:h-[70px] w-12 h-12"
              style={{ display: "inline-block" }}
            />
          </div>
          <div className="flex justify-between items-center gap-2 w-full">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900">
              4.5 Overall Rating For SUV / Crossover
            </h2>
            <span className="text-gray-600 text-sm sm:text-base">
              ({reviews.length} Reviews)
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          {/* Make Filter Dropdown */}
          <div className="w-full md:w-[200px]" ref={makeDropdownRef}>
            <label className="block text-sm font-medium text-black mb-1">
              Filter by make
            </label>
            <div className="relative">
              <button
                type="button"
                className="w-full flex justify-between items-center px-4 py-2 rounded-full text-black bg-white text-sm"
                onClick={() => setMakeDropdownOpen(!makeDropdownOpen)}
              >
                <span className="truncate">{selectedMake}</span>
                <svg
                  className="h-5 w-5 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {makeDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md py-1">
                  {makeOptions.map((option) => (
                    <div
                      key={option}
                      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setSelectedMake(option);
                        setMakeDropdownOpen(false);
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Rating Filter Dropdown */}
          <div className="w-full md:w-[200px]" ref={ratingDropdownRef}>
            <label className="block text-sm font-medium text-black mb-1">
              Filter by Rating
            </label>
            <div className="relative">
              <button
                type="button"
                className="w-full flex justify-between items-center px-4 py-2 text-black rounded-full bg-white text-sm"
                onClick={() => setRatingDropdownOpen(!ratingDropdownOpen)}
              >
                <span className="truncate">{selectedRating}</span>
                <svg
                  className="h-5 w-5 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {ratingDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md py-1">
                  {ratingOptions.map((option) => (
                    <div
                      key={option}
                      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setSelectedRating(option);
                        setRatingDropdownOpen(false);
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div
        className="
          grid grid-cols-1 
          sm:grid-cols-1 
          md:grid-cols-2 
          lg:grid-cols-2 
          xl:grid-cols-2 
          2xl:grid-cols-2 
          gap-6 sm:gap-8
        "
      >
        {filteredReviews.length === 0 && (
          <div className="col-span-full text-center text-gray-500 text-lg py-8">
            No reviews found for the selected filter.
          </div>
        )}
        {filteredReviews.map((review) => (
          <div
            key={review.id}
            className="
              bg-white rounded-2xl shadow border border-gray-100
              p-4 sm:p-6
              flex flex-col
              "
          >
            {/* Header Row: Avatar, Info, Stars */}
            <div className="flex items-center justify-between flex-wrap">
              {/* Left: Avatar + Name + Details inline */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <Image
                  src={review.avatar || "/placeholder.svg"}
                  alt={review.name}
                  width={48}
                  height={48}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 text-base sm:text-lg truncate">{review.name}</span>
                  </div>
                </div>
              </div>
              {/* Right: Stars + Rating */}
              <div className="flex items-center gap-1 ml-2 flex-shrink-0 mt-3 sm:mt-0">
                {[...Array(5)].map((_, i) => (
                  <AiFillStar
                    key={i}
                    size={20}
                    className="sm:w-6 sm:h-6"
                    color={i < Math.round(review.rating) ? "#FFC107" : "#E5E7EB"}
                  />
                ))}
                <span className="text-base sm:text-lg font-semibold text-gray-900 ml-2">{review.rating.toFixed(1)}</span>
              </div>
            </div>
            {/* Review Content */}
            <span className="text-xs text-gray-500 block truncate mt-5">
              Reviewed a {review.vehicle} on {review.date}
            </span>
            <div className="mt-4 text-gray-700 text-base leading-relaxed">
              {review.content}
            </div>
            {/* Action Buttons */}
            <div className="flex gap-4 mt-5">
              <button className="p-2 rounded-md hover:bg-gray-100">
                <Image
                  src="/AllCars/mdi_like-outline.svg"
                  alt="like"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
              </button>
              <button className="p-2 rounded-md hover:bg-gray-100">
                <Image
                  src="/AllCars/mdi_like-outline (1).svg"
                  alt="dislike"
                  width={20}
                  height={20}
                  className="w-5 h-5"
                />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
