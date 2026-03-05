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


export default function Home() {
  return (
     
    <>
    <HomeHero />
    <EstimateBudget /> 
    <LookingToDo />
    <DiscoverPerfectCar />
    <DiscoverByBody />
    <GetInstantOffer />
    <WhyChoose />
    <AboutOurCar />
    {/* <CarReviewsSection />
    <BuyingGuides /> */}
    </>
  );
}
