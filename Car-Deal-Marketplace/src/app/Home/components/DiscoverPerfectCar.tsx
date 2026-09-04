"use client";
import { useRouter } from 'next/navigation';

export default function DiscoverPerfectCar() {
  /*
  const buttons = [
    "Under $15K",
    "Under 100K Miles",
    "New",
    "2020 – 2022",
    "Honda",
    "4 Cylinder",
    "Used",
    "Toyota",
  ];
  */

  const buttons = [
    "Under $1000/mo",
    "BMW",
    "Min 20/mo",
    "2025-2026",
    "Honda",
    "Under $5000 down payment",
    "10,000 mileage/yr",
  ];

  const router = useRouter();

  const handleClick = (label: string) => {
    /*
    const filterMap: Record<string, Record<string, string | number>> = {
      'Under $15K': { maxPrice: 15000 },
      'Under 100K Miles': { maxMileage: 100000 },
      'New': { condition: 'new' },
      'Used': { condition: 'Used' },
      '2020 – 2022': { minYear: 2020, maxYear: 2022 },
      'Honda': { make: 'Honda' },
      'Toyota': { make: 'Toyota' },
      '4 Cylinder': { engine: "4 Cylinder" },
    };
    */

    const filterMap: Record<string, Record<string, string | number>> = {
      'Under $1000/mo': { maxPrice: 1000 },
      'BMW': { make: 'BMW' },
      'Min 20/mo': { minLeaseTermMonths: 20 },
      '2025-2026': { minYear: 2025, maxYear: 2026 },
      'Honda': { make: 'Honda' },
      'Under $5000 down payment': { maxDueAtSigning: 5000 },
      '10,000 mileage/yr': { mileagePerYear: 10000 },
    };

    const params = filterMap[label];
    const queryString = params ? `?${new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)])
    ).toString()}` : '';

    router.push(`/LeaseDeals${queryString}`);
  };

  return (
    <section className="flex max-w-full md:max-w-[1612px] mx-auto flex-col items-center gap-12 px-4 md:px-0">
      <div className="flex w-full max-w-[727px] flex-col items-center gap-2.5 px-2">
        <div className="flex h-[76px] flex-col justify-center self-stretch text-[#282828] text-center font-geist-mono text-[36px] md:text-[42px] font-bold capitalize">
          Discover your perfect car
        </div>
        <div className="w-[240px] border-t-4 border-[#7800B0] mx-auto" />
      </div>

      <div className="flex w-full max-w-[1586px] flex-col items-center gap-11 px-2">
        <div className="self-stretch text-[#282828] text-center font-geist-mono text-2xl md:text-[26px] font-bold capitalize">
          Browse by category
        </div>

        <div className="w-full grid grid-cols-2 gap-3 px-2 py-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-5 items-center">
          {buttons.map((label) => (
            <button
              key={label}
              onClick={() => handleClick(label)}
              className="w-full sm:w-auto flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 gap-2 bg-[#F6F6F6] border border-[#282828] rounded-full cursor-pointer hover:bg-[#7800B0] hover:text-white text-[#282828] transition-all duration-300 text-sm sm:text-base"
            >
              <div className="text-center font-geist-mono lg:text-[18px] md:text-[14px] font-normal truncate">
                {label}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
