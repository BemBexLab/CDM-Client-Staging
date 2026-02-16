import CarDealDifferenceSection from "@/app/NewCar/components/CarDealDifferenceSection";
import NewCarForSale from "@/app/NewCar/components/NewCarForSale";
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import PopularHatchBacks from "@/app/NewCar/components/PopularHatchBacks";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";

export default function Home() {
  return (
    <>
      <NewCarHero
      title="Get New Cars"
        imageSrc="/HeroSectionsMainImages/new.webp"
        imageAlt="Shiny New Car"
         />
      <NewCarForSale />
      <CarDealDifferenceSection />
      <TipsAndAdvice  />
      <PopularHatchBacks />
    </>  
  );
}
