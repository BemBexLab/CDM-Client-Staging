import AllCarsListing from "@/app/AllCars/components/AllCarsListing";
import React from 'react';
import ShopByPrice from "@/app/AllCars/components/ShopByPrice";
import ReviewsSection from "@/app/AllCars/components/ReviewSection";

const carMakes20 = [
  ["Lexus NX Hybrid vs Toyota RAV4 Hybrid", "Toyota Highlander Hybrid vs Lexus RX Hybrid", "Toyota Prius vs Toyota RAV4 Hybrid"],
  ["Toyota Venza vs Lexus NX Hybrid", "Toyota Highlander Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Lexus UX Hybrid"],
  ["Toyota Highlander Hybrid vs Toyota RAV4 Hybrid", "Toyota RAV4 Hybrid vs Hyundai Santa Fe Hybrid", "Lexus NX Hybrid vs Honda CR-V Hybrid"],
  ["Toyota Sienna vs Toyota Highlander Hybrid", "Toyota Highlander Hybrid vs Honda CR-V Hybrid", "BMW X5 vs Audi Q5 Hybrid Plug-in"],
];


export default function Certified({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  console.log("Rendered on SERVER");

  // Serialize incoming server-side `searchParams` into a query string
  const usp = new URLSearchParams();
  if (searchParams) {
    Object.entries(searchParams).forEach(([k, v]) => {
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