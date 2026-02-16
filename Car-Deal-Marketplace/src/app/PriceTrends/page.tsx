import CarPricing from "@/app/PriceTrends/components/CarPricing";
import MyCarWorth from "@/app/PriceTrends/components/MyCarWorth";
import PriceTrendHero from "@/app/PriceTrends/components/PriceTrendHero";
import QuestionsAnswers from "@/app/PriceTrends/components/QuestionsAnswers";
import UsedCarPriceIndex from "@/app/PriceTrends/components/UsedCarPriceIndex";
import VehiclePricingTable from "@/app/PriceTrends/components/VehiclePricingTable";
import FAQ from "@/app/UsedCar/components/FAQ";
import CarGurusIndex from "./components/CarGurusIndex";

export default function Home() {
  return (
    <>
      <PriceTrendHero />
      <CarPricing />
      <UsedCarPriceIndex />
      <CarGurusIndex />
      <VehiclePricingTable />
      <MyCarWorth />
      <FAQ />
      <QuestionsAnswers />
    </>
  );
}
