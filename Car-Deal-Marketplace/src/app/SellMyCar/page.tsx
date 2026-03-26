import React, { Suspense } from "react";
import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import CarIntentSelector from "./Components/WhatBringYouHere";

export default function Home() {
  return (
    <>
      <NewCarHero
        title="Sell My Car"
        imageSrc="/Frame 861 (1).png"
        imageAlt="Shiny New Car"
      />
      <Suspense fallback={<div />}>
        <CarIntentSelector />
      </Suspense>
    </>
  );
}
