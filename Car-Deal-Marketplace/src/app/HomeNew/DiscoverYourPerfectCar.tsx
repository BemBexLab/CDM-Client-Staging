"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

const bodyTypes = [
  {
    name: "Sedans",
    imageSrc: "/Home/Frame 910.webp",
  },
  {
    name: "Carry Truck",
    imageSrc: "/Home/Frame 923.webp",
  },
  {
    name: "SUV",
    imageSrc: "/Home/Frame 919.webp",
  },
  {
    name: "Coupes",
    imageSrc: "/Home/Frame 921.webp",
  },
  {
    name: "Hatchback",
    imageSrc: "/Home/Frame 925.webp",
  },
  {
    name: "Wagons",
    imageSrc: "/Home/Frame 924.webp",
  },
  {
    name: "Convertibles",
    imageSrc: "/Home/Frame 922.webp",
  },
  {
    name: "Minivan",
    imageSrc: "/Home/Frame 920.webp",
  },
];

export default function DiscoverYourPerfectCar() {
  const router = useRouter();

  const handleClick = (label: string) => {
    const filterMap: Record<string, Record<string, string | number>> = {
      Sedans: { body: "sedan" },
      "Carry Truck": { body: "truck" },
      SUV: { body: "suv" },
      Coupes: { body: "coupe" },
      Hatchback: { body: "hatchback" },
      Wagons: { body: "wagon" },
      Convertibles: { body: "convertible" },
      Minivan: { body: "minivan" },
    };

    const params = filterMap[label];
    const queryString = params
      ? `?${Object.entries(params)
          .map(
            ([key, value]) =>
              `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
          )
          .join("&")}`
      : "";

    router.push(`/AllCars${queryString}`);
  };

  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-8xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-[#2A2A2E] sm:text-[44px] lg:text-[54px]">
            Discover Your Perfect Car
          </h2>
          <div className="mx-auto mt-4 h-[3px] w-[120px] rounded-full bg-[#9120CE] sm:w-[124px]" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-4.5">
          {bodyTypes.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleClick(item.name)}
              className="group flex min-h-[250px] flex-col justify-between rounded-[18px] bg-[#F3E7FB] px-5 pb-5 pt-4 text-left transition hover:bg-[#eedcf9] sm:min-h-[270px] lg:min-h-[260px]"
            >
              <div className="relative mx-auto h-[178px] w-full max-w-[280px] sm:h-[205px] sm:max-w-[310px] lg:h-[188px] lg:max-w-[260px]">
                <Image
                  src={item.imageSrc}
                  alt={item.name}
                  fill
                  className="object-contain"
                  sizes="(min-width: 1024px) 260px, (min-width: 640px) 310px, 280px"
                />
              </div>
              <div className="pt-1 text-center text-base font-semibold text-[#26262B] sm:text-lg">
                {item.name}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}