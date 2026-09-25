import AboutOurCar from "@/app/Home/components/AboutOurCar";
import DiscoverByBody from "@/app/Home/components/BrowseByBody";
import BuyingGuides from "@/app/Home/components/BuyingGuides";
import CarReviewsSection from "@/app/Home/components/CarReview";
import DiscoverPerfectCar from "@/app/Home/components/DiscoverPerfectCar";
import EstimateBudget from "@/app/Home/components/EstimateBudget";
import GetInstantOffer from "@/app/Home/components/GetInstantOffer";
import HomeHero from "@/app/Home/components/HomeHero";
import LookingToDo from "@/app/Home/components/LookingToDo";
import WhyChoose from "@/app/Home/components/WhyChoose";

export const metadata = {
  title: "Best Lease Deal | Buy & Sell Cars | Car Deal Marketplace",
  description:
    "Find the best lease deals in town with no broker needed. Easy lease options, trusted car dealers, vehicle inspection services, financing solutions and vehicle history reports.",
  keywords: ["used cars in Pakistan", "car marketplace online", "sell car fast"],
  alternates: {
    canonical: "https://cardealmarketplace.com",
  },
};


export default function Home() {
  return (

    <>
      <HomeHero />
      {/* <EstimateBudget /> */}
      <LookingToDo />
      <DiscoverPerfectCar />
      {/* <DiscoverByBody /> */}
      <GetInstantOffer />
      <WhyChoose />
      <AboutOurCar />
      {/* <CarReviewsSection />
    <BuyingGuides /> */}
    </>
  );
}
