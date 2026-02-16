"use client";
import { useRouter } from 'next/navigation';

export default function DiscoverPerfectCar() {
  const buttons = [
    "Under $15K",
    "Fuel Efficient Cars",
    "Family Cars",
    "Electric",
    "Hybrid/Plug-in",
    "Accessible luxury",
    "Great deals",
    "Best cars in show",
  ];

  const router = useRouter();

  const handleClick = (label: string) => {
    if (label === 'Under $15K') {
      router.push('/AllCars?maxPrice=15000');
      return;
    }
    // default: navigate to AllCars without filters
    router.push('/AllCars');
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
        <div className="self-stretch text-[#282828] text-center font-geist-mono text-2xl md:text-[28px] font-bold capitalize">
          Browse by category
        </div>

        <div className="flex flex-wrap justify-center gap-5 self-stretch">
          {buttons.map((label) => (
            <button
              key={label}
              onClick={() => handleClick(label)}
              className="flex px-5 py-2.5 justify-center items-center gap-2.5 bg-[#F6F6F6] border border-[#282828] rounded-full cursor-pointer whitespace-nowrap hover:bg-[#7800B0] hover:text-white text-[#282828] transition-all duration-300"
            >
              <div className="text-center font-geist-mono lg:text-[18px] md:text-[14px] font-normal">
                {label}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
