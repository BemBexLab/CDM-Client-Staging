import GetInstantOffer from "./components/GetInstantOffer";
import HiddenCostsSection from "./components/HiddenCostsSection";
import NewCarHero from "./components/RegistryHero";
import TrustLogisticsSection from "./components/TrustLogisticsSection";
import VehicleTransportSection from "./components/VehicleTransportSection";

export const metadata = {
  title: "Car Shipping & Delivery Information | CarDeal Marketplace",
  description:
    "Learn how CarDeal Marketplace handles car shipping and delivery. Safe, secure, and reliable transport process for buyers and sellers.",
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
};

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
