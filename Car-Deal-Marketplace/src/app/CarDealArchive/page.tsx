import CarDetailArchive from "@/app/CarDealArchive/components/ExtendableSideBar/CarLisiting";
import NewCarHero from "@/app/NewCar/components/NewCarHero";

export default function CarDealArchive() {
  return (
    <>
      <NewCarHero
        title="Learn more about vehicle"
        imageSrc="/HeroSectionsMainImages/comparecardetail.png"
        imageAlt="Shiny New Car"
      />
      <br />
      <br />
      <CarDetailArchive />
    </>
  );
}