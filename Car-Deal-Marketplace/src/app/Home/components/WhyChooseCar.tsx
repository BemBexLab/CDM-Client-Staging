import Image from "next/image";

type Feature = {
  logo: string;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    logo: "/Home/image 29 (traced).png",
    title: "Home Transparency",
    description:
      "Clear pricing, full history, and honest ratings so you know what you're getting.",
  },
  {
    logo: "/Home/image 13 (traced).png",
    title: "Unbiased information",
    description:
      "Deal ratings, vehicle history, and financing help you make the best decision for you.",
  },
  {
    logo: "/Home/image 14 (traced).png",
    title: "Largest selection",
    description:
      "Car deal market place brings you the most inventory so you can find your dream car at the best price.",
  },
  {
    logo: "/Home/image 15 (traced).png",
    title: "More ways to buy & sell",
    description:
      "Do more from home (if you want to)! Visit the dealer or buy and sell online.",
  },
];

export default function WhyChooseCar() {
  return (
    <section className="bg-white pb-14 sm:pb-16 lg:pb-20">
      <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-[34px] font-semibold leading-none tracking-[-0.04em] text-[#2B2B2F] sm:text-[42px] lg:text-[52px]">
            Why Choose Car Deal Market Place
          </h2>
          <div className="mx-auto mt-4 h-[3px] w-[96px] rounded-full bg-[#8E1ACB] sm:w-[112px]" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-2 2xl:grid-cols-4 lg:gap-6">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-[22px] bg-[#F3EAFB] px-7 pb-9 pt-10 text-center"
            >
              <div className="relative mx-auto h-[74px] w-[74px]">
                <Image
                  src={feature.logo}
                  alt={feature.title}
                  fill
                  className="object-contain"
                  sizes="74px"
                />
              </div>

              <h3 className="mt-6 text-[22px] font-semibold leading-[1.2] text-[#2D2D31]">
                {feature.title}
              </h3>

              <p className="mt-5 text-[16px] leading-[1.65] text-[#67636A]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
