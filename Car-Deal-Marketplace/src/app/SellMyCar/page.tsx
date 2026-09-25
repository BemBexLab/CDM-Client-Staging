import React, { Suspense } from "react";
import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import CarIntentSelector from "./Components/WhatBringYouHere";

export const metadata = {
  title: "Buy & Sell Cars Online | Sell Cars on Car Deal Marketplace",
  description:
    "Buy and sell cars online with ease. List your vehicle on Car Deal Marketplace, connect with genuine buyers, enjoy a simple selling process, and get the best value for your car.",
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
  alternates: {
    canonical: "https://cardealmarketplace.com/SellMyCar",
  },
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
