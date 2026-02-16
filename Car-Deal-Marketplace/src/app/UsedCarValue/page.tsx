import AboutOurCar from "@/app/Home/components/AboutOurCar";
import WhyDoMore from "@/app/StartYourOnlinePurchase/components/WhyDoMore";
import BuyersResources from "@/app/UsedCarValue/components/BuyersResources";
import HowItsWorkUsedCar from "@/app/UsedCarValue/components/HowItsWorkUsedCarValue";
import SellersResources from "@/app/UsedCarValue/components/SellersResources";
import SellYourCarWithCarDeal from "@/app/UsedCarValue/components/SellYourCarWithCarDeal";
import UsedCarValueHero from "@/app/UsedCarValue/components/UsedCardValueHero";

const customFeatures = [
  {
    logo: "/History 2.svg",
    title: "Get a real-time valuation",
    description: "See your car's current market value powered by real-time pricing data.",
  },
  {
    logo: "/image 3 (traced) (1).svg",
    title: "Track your car’s value",
    description: "Receive monthly emails with your car's updated value and market insights.",
  },
  {
    logo: "/image 2 (traced) (1).svg",
    title: "Know when to buy or sell",
    description: "Make informed decisions with the latest trends, sales, and up-to-date pricing.",
  },
];

export default function Home() {
  return (
    <>
      <UsedCarValueHero />

      <WhyDoMore
        title="sell from home"
        features={customFeatures}
      />
      <HowItsWorkUsedCar />
      <SellYourCarWithCarDeal />
      <AboutOurCar />
      <SellersResources />
      <BuyersResources />
    </>
  );
}
