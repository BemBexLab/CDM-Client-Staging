import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import { Suspense } from "react";
import AllCarsListing from "../AllCars/components/AllCarsListing";

export default function Home() {
  return (
    <>
      <NewCarHero
      title="Get New Cars"
        imageSrc="/HeroSectionsMainImages/new.webp"
        imageAlt="Shiny New Car"
         />
      <NewCarForSale />
      <Suspense fallback={<div className="p-6 text-center text-black">Loading listings...</div>}>
              <AllCarsListing initialConditions={["New"]} />
            </Suspense>
      <CarDealDifferenceSection />
      <TipsAndAdvice  />
      <PopularHatchBacks />
    </>  
  );
}
