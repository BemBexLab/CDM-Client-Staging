import ElectricCar from "@/app/ElectricCar/components/ElectricCarHero";
import WhyYouShould from "@/app/ElectricCar/components/WhyYouShould";
import ShoppingForUsedCar from "@/app/UsedCar/components/ShoppingForUsedCar";
import { cards } from "../Data/BodyTypeData";
import CarReviewsSection from "@/app/Home/components/CarReview";
import ShopEVsByMake from "@/app/ElectricCar/components/ShopEVsByMake";
import FAQ from "../UsedCar/components/FAQ";
   

const carMakes = [
  ["Mini", "BMW", "Volkswagen", "Rivian", "Genesis"],
  ["Mercedes", "Porsche", "Tesla", "Rivian", "Smart"],
  ["Toyota", "Lucid", "Volkswagen", "Subaru", "Kia"],
  ["Volvo", "Ford", "Audi", "Fiat", "Polestar"],
  ["Jaguar", "GMC", "Nissan", "Chevrolet", "Hyundai"],
];

const carPrice = [
  ["Cheap.", "Under $5,000", "Under $10,000", "Under $15,000", "Under $20,000"],
  ["Under $25,000", "Under $30,000", "Under $40,000"],
  ["Toyota", "Lucid", "Volkswagen", "Subaru", "Kia"],

];

export default function Home() {
  return (
    <>
     <ElectricCar />
     <WhyYouShould />
     <ShoppingForUsedCar
              cards={cards}
              heading="Shop EVs by body style"
              subheading1=""
              subheading2="" // You can remove this to hide it
         />
      <CarReviewsSection />   
      <ShopEVsByMake title="Shop EVs By Make" carMakes={carMakes} />
      <ShopEVsByMake title="Shop EVs By Price" carMakes={carPrice} />
      <FAQ />

    </>  
  );
}
