import React, { Suspense } from "react";
import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import CarIntentSelector from "./Components/WhatBringYouHere";

export const metadata = {
  title: "Sell My Car Online – List Your Car for Sale Fast | CarDeal Marketplace",
  description:
    "Want to sell your car fast? Post your ad, get instant exposure, and connect with serious buyers on CarDeal Marketplace.",
  keywords: [
    "sell my car online",
    "sell car fast",
    "list car for sale",
    "post car ad online",
    "car selling website",
    "sell used car online",
    "car marketplace sellers",
    "how to sell my car fast",
    "online car listing platform",
    "sell vehicle online",
  ],
};

export default function Home() {
  return (
    <>
      <NewCarHero
        title="Sell My Car"
        imageSrc="/image12.png"
        imageAlt="Shiny New Car"
      />
      <Suspense fallback={<div />}>
        <CarIntentSelector />
      </Suspense>
    </>
  );
}
