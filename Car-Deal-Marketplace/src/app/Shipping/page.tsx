import GetInstantOffer from "./components/GetInstantOffer";
import HiddenCostsSection from "./components/HiddenCostsSection";
import NewCarHero from "./components/RegistryHero";
import TrustLogisticsSection from "./components/TrustLogisticsSection";
import VehicleTransportSection from "./components/VehicleTransportSection";

export const metadata = {
  title: "Car Shipping Services | Car Deal Marketplace",
  description:
    "Ship your vehicle safely with Car Deal Marketplace. Get reliable and affordable car shipping services with trusted transport partners, secure delivery and nationwide vehicle.",
  keywords: [
    "car shipping",
    "vehicle shipping service",
    "car delivery process",
    "car transport service",
    "how car shipping works",
    "online car delivery",
    "safe car transport",
    "buy car delivery service",
    "vehicle logistics",
    "car marketplace shipping",
  ],
  alternates: {
    canonical: "https://cardealmarketplace.com/Shipping",
  },
};

export default function Home() {
  return (
    <>
      <NewCarHero
        title="Get New Cars"
        imageSrc="/shippingbannerr.png"
        imageAlt="Shiny New Car"
      />
      <VehicleTransportSection />
      <HiddenCostsSection />
      <TrustLogisticsSection />
      <GetInstantOffer />
    </>
  );
}
