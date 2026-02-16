
import NewCarHero from "@/app/NewCar/components/NewCarHero";
import SearchForDealer from "@/app/DealershipNearMe/components/SearchForDealer";

export default function DealershipNearMe() {
  return (
    <>
      <NewCarHero
        title="Find Your Nearest Dealer"
        imageSrc="/HeroSectionsMainImages/dealershipnearme.png"
        imageAlt="Local dealership banner"
      />
      <SearchForDealer />
    </>
  );
}
