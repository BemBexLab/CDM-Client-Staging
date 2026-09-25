import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import { Suspense } from "react";
import AllCarsListing from "../AllCars/components/AllCarsListing";
import ScrollToSection from "../UsedCar/components/ScrollToSection";

export const metadata = {
  title: "New Car Marketplace | Car Deals Marketplace New Cars",
  description:
    "Explore the latest new cars on Car Deals Marketplace. Browse top brands, compare models and prices, and find the perfect new vehicle from trusted dealers in one place.",
  keywords: [
    "new cars for sale",
    "buy new cars online",
    "latest car models",
    "brand new cars",
    "new vehicle listings",
    "car marketplace online",
    "find new cars",
    "compare new cars",
    "best new car deals",
    "sell new car online",
  ],
  alternates: {
    canonical: "https://cardealmarketplace.com/NewCar",
  },
};

export default async function Home({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> | Promise<Record<string, string | string[] | undefined>> }) {
  // `searchParams` can be a Promise when the app router resolves the server component.
  // Await it if necessary before reading its keys (avoids the "searchParams is a Promise" error).
  let resolvedSearchParams: Record<string, string | string[] | undefined> | undefined = searchParams as any;
  if (resolvedSearchParams && typeof (resolvedSearchParams as any)?.then === 'function') {
    resolvedSearchParams = await (resolvedSearchParams as any);
  }

  // Serialize incoming server-side `searchParams` into a query string
  const usp = new URLSearchParams();
  if (resolvedSearchParams) {
    Object.entries(resolvedSearchParams).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        v.forEach((item) => {
          if (item !== undefined) usp.append(k, String(item));
        });
      } else if (v !== undefined) {
        usp.append(k, String(v));
      }
    });
  }
  const searchString = usp.toString();
  return (
    <>
      <NewCarHero
        title="Get New Cars"
        imageSrc="/HeroSectionsMainImages/new.webp"
        imageAlt="Shiny New Car"
      />
      <NewCarForSale />
      <ScrollToSection id="listings">
        <Suspense fallback={<div className="p-6 text-center text-black">Loading listings...</div>}>
          <AllCarsListing initialConditions={["New"]} searchString={searchString} />
        </Suspense>
      </ScrollToSection>
      <CarDealDifferenceSection />
      <TipsAndAdvice />
      <PopularHatchBacks />
    </>
  );
}
