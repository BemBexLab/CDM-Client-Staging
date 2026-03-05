import GetInstantOffer from "./components/GetInstantOffer";
import HiddenCostsSection from "./components/HiddenCostsSection";
import NewCarHero from "./components/RegistryHero";
import ServicesSection from "./components/ServicesSection";
import TrustLogisticsSection from "./components/TrustLogisticsSection";
import VehicleTransportSection from "./components/VehicleTransportSection";

export default function Home() {
  return (
    <>
     <NewCarHero
      title="Get New Cars"
        imageSrc="/Group 72.png"
        imageAlt="Shiny New Car"
         />
\
     <VehicleTransportSection />
     <ServicesSection />
     <HiddenCostsSection />
     <TrustLogisticsSection />
     <GetInstantOffer />
    </>  
  );
}
