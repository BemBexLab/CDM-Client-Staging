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
import React, { Suspense } from 'react';
import AllCarsListing from "../AllCars/components/AllCarsListing";
import ScrollToSection from "./components/ScrollToSection";
export default function Home() {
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
        <Suspense fallback={<div className="p-6 text-center text-black">Loading listings...</div>}>
          <AllCarsListing initialConditions={["Used"]} />
        </Suspense>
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
