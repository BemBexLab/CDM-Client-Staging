import BrowseCertifiedPreOwned from "@/app/UsedCar/components/BrowseCertifiedPreOwned";
import ByMakeAndModalSection from "@/app/UsedCar/components/ByMakeAndModalSection";
import FAQ from "@/app/UsedCar/components/FAQ";
import FindGreatDeal from "@/app/UsedCar/components/FindGreatDeal";
import PopularCars from "@/app/UsedCar/components/PopularCars";
import SellYourCarYourSelf from "@/app/UsedCar/components/SellYourCarYourself";
import ShoppingForUsedCar from "@/app/UsedCar/components/ShoppingForUsedCar";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import { cards } from "@/app/Data/BodyTypeData";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import React from 'react';
import AllCarsListing from "../AllCars/components/AllCarsListing";
import ScrollToSection from "./components/ScrollToSection";

export const metadata = {
  title: "Used Car Marketplace | Car Deals Marketplace Used Cars",
  description:
    "Shop quality used cars on Car Deals Marketplace, your trusted used car marketplace. Browse verified listings, compare prices, and find the right vehicle with confidence.",
  keywords: [
    "used cars for sale",
    "buy used cars online",
    "second hand cars",
    "cheap used cars",
    "used car marketplace",
    "car listings online",
    "buy car near me",
    "used vehicles for sale",
    "best used car deals",
    "sell used car online",
  ],
  alternates: {
    canonical: "https://cardealmarketplace.com/UsedCar",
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
        title="Get Used Cars"
        imageSrc="/HeroSectionsMainImages/used.webp"
        imageAlt="Shiny New Car"
      />
      <br className="hidden md:block" />
      <br className="hidden md:block" />
      <br className="hidden md:block" />
      <ByMakeAndModalSection />
      <ScrollToSection id="listings">
        <AllCarsListing initialConditions={["Used"]} searchString={searchString} />
      </ScrollToSection>

      {/* <ShoppingForUsedCar
         cards={cards}
         heading="Shopping for a Used Car?"
         subheading1="Know more, shop wisely"
         subheading2="By Body Style" // You can remove this to hide it
    /> */}
      <SellYourCarYourSelf />
      <BrowseCertifiedPreOwned />
      <FindGreatDeal />
      <TipsAndAdvice />
      <FAQ />
      <PopularCars />
    </>
  );
}
