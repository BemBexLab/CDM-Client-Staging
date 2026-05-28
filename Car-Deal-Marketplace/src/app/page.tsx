// import AboutOurCar from "@/app/Home/components/AboutOurCar";
// import DiscoverByBody from "@/app/Home/components/BrowseByBody";
// import BuyingGuides from "@/app/Home/components/BuyingGuides";
// import CarReviewsSection from "@/app/Home/components/CarReview";
// import DiscoverPerfectCar from "@/app/Home/components/DiscoverPerfectCar";
// import EstimateBudget from "@/app/Home/components/EstimateBudget";
// import GetInstantOffer from "@/app/Home/components/GetInstantOffer";
// import HomeHero from "@/app/Home/components/HomeHero";
// import LookingToDo from "@/app/Home/components/LookingToDo";
// import WhyChoose from "@/app/Home/components/WhyChoose";

// export const metadata = {
//   title: "Buy & Sell Cars Online | Car Deal Marketplace",
//   description:
//     "Looking to buy or sell a car? CarDeal Marketplace makes it fast, secure, and simple with verified listings and direct buyer connections.",
//   keywords: ["used cars in Pakistan", "car marketplace online", "sell car fast"],
// };


// export default function Home() {
//   return (

//     <>
//       <HomeHero />
//       <EstimateBudget />
//       <LookingToDo />
//       <DiscoverPerfectCar />
//       <DiscoverByBody />
//       <GetInstantOffer />
//       <WhyChoose />
//       <AboutOurCar />
//       {/* <CarReviewsSection />
//     <BuyingGuides /> */}
//     </>
//   );
// }





import AboutOurCar from "@/app/Home/components/AboutOurCar";
import DiscoverByBody from "@/app/Home/components/BrowseByBody";
import BuyingGuides from "@/app/Home/components/BuyingGuides";
import CarReviewsSection from "@/app/Home/components/CarReview";
import DiscoverPerfectCar from "@/app/Home/components/DiscoverPerfectCar";
import EstimateBudget from "@/app/Home/components/EstimateBudget";
import GetInstantOffer from "./HomeNew/GetInstantOffer";
import HomeHero from "@/app/Home/components/HomeHero";
import LookingToDo from "@/app/Home/components/LookingToDo";
import WhyChoose from "@/app/Home/components/WhyChoose";
import EstimateBudget2 from "./HomeNew/EstimateBudget2";
import DiscoverYourPerfectCar from "./HomeNew/DiscoverYourPerfectCar";
import GetInstantOffers from "./HomeNew/GetInstantOffers";
import WhyChooseCar from "./HomeNew/WhyChooseCar";
import FAQs from "./HomeNew/FAQs";
import HomeHero2 from "./HomeNew/HomeHero2";

export const metadata = {
  title: "Buy & Sell Cars Online | Car Deal Marketplace",
  description:
    "Looking to buy or sell a car? CarDeal Marketplace makes it fast, secure, and simple with verified listings and direct buyer connections.",
  keywords: ["used cars in Pakistan", "car marketplace online", "sell car fast"],
};


export default function Home() {
  return (

    <>
      <HomeHero2 />
      {/* <EstimateBudget /> */}
      <EstimateBudget2 />
      {/* <LookingToDo /> */}
      <DiscoverYourPerfectCar />
      {/* <DiscoverPerfectCar /> */}
      <GetInstantOffers />
      <WhyChooseCar />
      <FAQs />
      {/* <DiscoverByBody /> */}
      <GetInstantOffer />
      {/* <WhyChoose /> */}
      {/* <AboutOurCar /> */}
      {/* <CarReviewsSection />
    <BuyingGuides /> */}
    </>
  );
}