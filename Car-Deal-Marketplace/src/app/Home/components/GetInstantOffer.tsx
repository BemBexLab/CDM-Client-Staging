import Image from "next/image";
import Link from "next/link";

export default function GetInstantOffer() {
  return (
    <section className="overflow-x-clip bg-white pb-14 sm:pb-16 lg:pb-20">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="relative">
          <div className="relative mx-auto flex max-w-[1100px] items-center justify-center rounded-[28px] bg-[#EFE2F6] min-h-[260px] px-6 py-10 sm:min-h-[320px] sm:px-10 sm:py-12 lg:min-h-[360px] lg:px-16">
            <div className="mx-auto flex max-w-[920px] flex-col items-center text-center xl:max-w-[920px] lg:max-w-[620px]">
              <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#2B2B2F] sm:text-4xl lg:text-[3rem]">
                Get Instant Offers To Sell Your Car
              </h2>
              <p className="mt-4 max-w-[570px] text-sm leading-relaxed text-[#6D6874] sm:text-base">
                Get offers in minutes. Choose to sell 100% online or to a local
                dealer.
              </p>
              <Link
                href="/SellMyCar"
                className="mt-6 inline-flex h-12 min-w-[138px] items-center justify-center rounded-full bg-[#7D07C0] px-8 text-sm font-medium text-white transition hover:bg-[#6900a7] sm:h-[52px] sm:min-w-[148px]"
              >
                Get Your Offer
              </Link>
            </div>
          </div>

          <div className="pointer-events-none relative mx-auto mt-10 h-[180px] w-[360px] sm:mt-8 sm:h-[250px] sm:w-[560px] lg:absolute lg:bottom-[-56px] lg:right-[-520px] lg:mt-0 lg:h-[360px] lg:w-[720px] xl:bottom-[-64px] xl:right-[-470px] xl:h-[390px] xl:w-[800px] 2xl:bottom-[-72px] 2xl:right-[-420px] 2xl:h-[420px] 2xl:w-[860px]">
            <Image
              src="/Home/Group 65.png"
              alt="Black luxury car"
              fill
              priority
              className="object-contain object-right-bottom"
              sizes="(min-width: 1024px) 860px, (min-width: 640px) 560px, 360px"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
