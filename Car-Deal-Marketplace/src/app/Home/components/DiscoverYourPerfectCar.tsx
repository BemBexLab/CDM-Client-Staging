<<<<<<< HEAD
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

const bodyTypes = [
  {
    name: "Sedans",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 911.png",
  },
  {
    name: "Carry Truck",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 923.png",
  },
  {
    name: "SUV",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 919.png",
  },
  {
    name: "Coupes",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 921.png",
  },
  {
    name: "Hatchback",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 925.png",
  },
  {
    name: "Wagons",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 924.png",
  },
  {
    name: "Convertibles",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 922.png",
  },
  {
    name: "Minivan",
    imageSrc: "/Home/discoverYourPerfectCar/Frame 920.png",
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

=======
import Image from "next/image";
import Link from "next/link";

const placeholderCar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <Image
      src=""
      width={500}
      height={500}
      alt="Picture of the author"
    />
  `);

const bodyTypes = [
  { name: "Sedans", href: "/AllCars?body=sedan", imageSrc: "/Home/discoverYourPerfectCar/Frame 911.png" },
  { name: "Carry Truck", href: "/AllCars?body=truck", imageSrc: "/Home/discoverYourPerfectCar/Frame 923.png" },
  { name: "SUV", href: "/AllCars?body=suv", imageSrc: "/Home/discoverYourPerfectCar/Frame 919.png" },
  { name: "Coupes", href: "/AllCars?body=coupe", imageSrc: "/Home/discoverYourPerfectCar/Frame 921.png" },
  { name: "Hatchback", href: "/AllCars?body=hatchback", imageSrc: "/Home/discoverYourPerfectCar/Frame 925.png" },
  { name: "Wagons", href: "/AllCars?body=wagon", imageSrc: "/Home/discoverYourPerfectCar/Frame 924.png" },
  { name: "Convertibles", href: "/AllCars?body=convertible", imageSrc: "/Home/discoverYourPerfectCar/Frame 922.png" },
  { name: "Minivan", href: "/AllCars?body=minivan", imageSrc: "/Home/discoverYourPerfectCar/Frame 920.png" },
];

export default function DiscoverYourPerfectCar() {
>>>>>>> b2dfdf87ed2e68c4b4b9ce46cdf9ff96624509f4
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
<<<<<<< HEAD
            <button
              key={item.name}
              type="button"
              onClick={() => handleClick(item.name)}
              className="group flex min-h-[250px] flex-col justify-between rounded-[18px] bg-[#F3E7FB] px-5 pb-5 pt-4 text-left transition hover:bg-[#eedcf9] sm:min-h-[270px] lg:min-h-[260px]"
=======
            <Link
              key={item.name}
              href={item.href}
              className="group flex min-h-[250px] flex-col justify-between rounded-[18px] bg-[#F3E7FB] px-5 pb-5 pt-4 transition hover:bg-[#eedcf9] sm:min-h-[270px] lg:min-h-[260px]"
>>>>>>> b2dfdf87ed2e68c4b4b9ce46cdf9ff96624509f4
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
<<<<<<< HEAD
            </button>
=======
            </Link>
>>>>>>> b2dfdf87ed2e68c4b4b9ce46cdf9ff96624509f4
          ))}
        </div>
      </div>
    </section>
  );
}
