
import CertifiedCarByBodyStyle from "@/app/Certified/components/CertifiedCarByBodyStyle";
import CertifiedPreOwnedSection from "@/app/Certified/components/CertifiedPreOwnedSection";
import NewCarReliability from "@/app/Certified/components/NewCarReliability";
import TipsAndAdvice from "@/app/UsedCar/components/TipsAndAdvice";
import NewCarHero from "../NewCar/components/NewCarHero";

export default function Certified() {
  return (
    <>
      <NewCarHero
        title="Get Certified Cars"
        imageSrc="/HeroSectionsMainImages/Rectangle 17 (2).png"
        imageAlt="Shiny New Car"
      />
      <CertifiedPreOwnedSection />
      <NewCarReliability />
      <TipsAndAdvice  />
      <CertifiedCarByBodyStyle />
    </>
  );
}
