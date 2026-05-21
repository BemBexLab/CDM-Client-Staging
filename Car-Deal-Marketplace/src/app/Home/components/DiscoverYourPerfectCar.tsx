import Image from "next/image";
import Link from "next/link";

const placeholderCar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <Image
      src="/profile.png"
      width={500}
      height={500}
      alt="Picture of the author"
    />
  `);

const bodyTypes = [
  { name: "Sedans", href: "/AllCars?body=sedan", imageSrc: placeholderCar },
  { name: "Carry Truck", href: "/AllCars?body=truck", imageSrc: placeholderCar },
  { name: "SUV", href: "/AllCars?body=suv", imageSrc: placeholderCar },
  { name: "Coupes", href: "/AllCars?body=coupe", imageSrc: placeholderCar },
  { name: "Hatchback", href: "/AllCars?body=hatchback", imageSrc: placeholderCar },
  { name: "Wagons", href: "/AllCars?body=wagon", imageSrc: placeholderCar },
  { name: "Convertibles", href: "/AllCars?body=convertible", imageSrc: placeholderCar },
  { name: "Minivan", href: "/AllCars?body=minivan", imageSrc: placeholderCar },
];

export default function DiscoverYourPerfectCar() {
  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-[36px] font-semibold leading-none tracking-[-0.04em] text-[#2A2A2E] sm:text-[44px] lg:text-[54px]">
            Discover Your Perfect Car
          </h2>
          <div className="mx-auto mt-4 h-[3px] w-[120px] rounded-full bg-[#9120CE] sm:w-[124px]" />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-3.5">
          {bodyTypes.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group rounded-[14px] bg-[#F3E7FB] px-4 pb-4 pt-3 transition hover:bg-[#eedcf9]"
            >
              <div className="relative mx-auto h-[120px] w-full max-w-[180px] sm:h-[132px] lg:h-[118px] lg:max-w-[170px]">
                <Image
                  src={item.imageSrc}
                  alt={item.name}
                  fill
                  className="object-contain"
                  sizes="(min-width: 1024px) 170px, (min-width: 640px) 180px, 180px"
                />
              </div>
              <div className="mt-2 text-center font-semibold text-md font-medium text-[#26262B]">
                {item.name}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
