import GetInstantOffer from "./components/GetInstantOffer";
import HiddenCostsSection from "./components/HiddenCostsSection";
import NewCarHero from "./components/RegistryHero";
import TrustLogisticsSection from "./components/TrustLogisticsSection";
import VehicleTransportSection from "./components/VehicleTransportSection";

export default function Home() {
  return (
    <>
     <NewCarHero
      title="Get New Cars"
        imageSrc="/shippingbannerr.png"
        imageAlt="Shiny New Car"
         />
\
     <VehicleTransportSection />
     <HiddenCostsSection />
     <TrustLogisticsSection />
     <GetInstantOffer />
    </>  
  );
}
