import AllCarsListing from "@/app/AllCars/components/AllCarsListing";
import React from 'react';
import ShopByPrice from "@/app/AllCars/components/ShopByPrice";
import ReviewsSection from "@/app/AllCars/components/ReviewSection";

export const metadata = {
  title: "Online Car Marketplace | Verified Vehicle Listings",
  description:
    "Browse verified vehicle listings on a reliable online car marketplace. Buy cars with confidence using Car Deals Marketplace, offering financing options and car shipping.",
  keywords: [
    "all cars for sale",
    "browse cars online",
    "used cars marketplace",
    "new cars for sale",
    "car listings website",
    "buy cars online",
    "find cars near me",
    "car marketplace Pakistan",
    "used cars Pakistan",
    "vehicle listings platform",
  ],
  alternates: {
    canonical: "https://cardealmarketplace.com/AllCars",
  },
};

const carMakes20 = [
  ["Lexus NX Hybrid vs Toyota RAV4 Hybrid", "Toyota Highlander Hybrid vs Lexus RX Hybrid", "Toyota Prius vs Toyota RAV4 Hybrid"],
  ["Toyota Venza vs Lexus NX Hybrid", "Toyota Highlander Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Lexus UX Hybrid"],
  ["Toyota Highlander Hybrid vs Toyota RAV4 Hybrid", "Toyota RAV4 Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Honda CR-V Hybrid"],
  ["Toyota Sienna vs Toyota Highlander Hybrid", "Toyota Highlander Hybrid vs Honda CR-V Hybrid", "BMW X5 vs Audi Q5 Hybrid Plug-in"],
];


export default async function Certified({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> | Promise<Record<string, string | string[] | undefined>> }) {
  console.log("Rendered on SERVER");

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
      <AllCarsListing searchString={searchString} />

      {/* <ReviewsSection /> */}
      {/* <br />
      <ShopByPrice title2="Shop By City" carMakes={carMakes20} />
      <ShopByPrice title2="SUVs / Crossovers by Make" carMakes={carMakes20} />
      <ShopByPrice title2="Popular SUVs / Crossovers" carMakes={carMakes20} />
      <ShopByPrice title2="Hybrid SUVs" carMakes={carMakes20} />
      <ShopByPrice title2="Shop by Fuel Type" carMakes={carMakes20} /> */}
    </>
  );
}