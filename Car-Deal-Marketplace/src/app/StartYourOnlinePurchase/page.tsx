import CustomerTestimonials from "@/app/StartYourOnlinePurchase/components/CustomerTestimonials";
import HowItWork from "@/app/StartYourOnlinePurchase/components/HowItsWork";
import StartYourOnlineHero from "@/app/StartYourOnlinePurchase/components/StartYouOnlineHero";
import WhyDoMore from "@/app/StartYourOnlinePurchase/components/WhyDoMore";
import FAQ from "@/app/UsedCar/components/FAQ";



export default function Home() {
  return (
    <>
      
        <StartYourOnlineHero />
        <WhyDoMore />
        <CustomerTestimonials />
        <HowItWork />
        <FAQ />
    </>  
  );
}
