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

const cars = [
  { id: "left", alt: "Left car", src: "/Home/GetInstantOffers/image 48.png" },
  { id: "center", alt: "Center car", src: "/Home/GetInstantOffers/image 47.png" },
  { id: "right", alt: "Right car", src: "/Home/GetInstantOffers/image 49.png" },
];

export default function GetInstantOffers() {
  return (
    <section className="bg-white py-14 sm:py-16 lg:py-20">
      <div className="">
        <div className="bg-[#F1E3F8] px-6 py-8 text-center sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <h2 className="text-[34px] font-semibold leading-none tracking-[-0.04em] text-[#2A2A2E] sm:text-[42px] lg:text-[50px]">
            Get Instant Offers To Sell Your Car
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[14px] leading-[1.45] text-[#68646D] sm:text-[15px] lg:mt-3 lg:text-[16px]">
            Get offers in minutes. Choose to sell 100% online or to a local
            dealer.
          </p>

          <div className="mt-8 flex flex-col items-center gap-1 sm:flex-row sm:items-end sm:justify-center sm:gap-0 lg:mt-10">
            {cars.map((car, index) => (
              <div
                key={car.id}
                className={`relative mx-auto w-full ${
                  index === 1
                    ? "z-10 max-w-[520px] sm:w-[520px] lg:max-w-[620px] lg:w-[620px]"
                    : index === 0
                      ? "max-w-[410px] sm:mr-[-220px] sm:w-[410px] lg:max-w-[480px] lg:mr-[-285px] lg:w-[480px]"
                      : "max-w-[410px] sm:ml-[-220px] sm:w-[410px] lg:max-w-[480px] lg:ml-[-285px] lg:w-[480px]"
                }`}
              >
                <div
                  className={`relative w-full ${
                    index === 1 ? "h-[275px] lg:h-[345px]" : "h-[225px] lg:h-[275px]"
                  }`}
                >
                  <Image
                    src={car.src}
                    alt={car.alt}
                    fill
                    className="object-contain"
                    sizes="(min-width: 1024px) 620px, (min-width: 640px) 520px, 410px"
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/SellMyCar"
            className="mt-7 inline-flex h-[50px] min-w-[150px] items-center justify-center rounded-full bg-[#8302BF] px-8 text-[16px] font-medium text-white transition hover:bg-[#6f00a5] lg:mt-8 lg:h-[54px] lg:min-w-[176px]"
          >
            Get Your Offer
          </Link>
        </div>
      </div>
    </section>
  );
}
