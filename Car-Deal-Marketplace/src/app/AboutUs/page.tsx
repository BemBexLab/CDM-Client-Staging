import NewCarHero from "@/app/NewCar/components/NewCarHero";
import OurStorySection from "./components/OurStorySection";
import BrandsSection from "./components/BrandsSection";
import FAQ from "./components/FAQs";
export const metadata = {
    title: "About Car Deal Marketplace | Trusted Automotive Marketplace",
    description:
        "Learn about Car Deal Marketplace, a trusted automotive marketplace dedicated to helping customers buy, sell, finance, lease and ship vehicles with confidence.",
    keywords: [
        "about car marketplace",
        "car marketplace platform",
        "buy and sell cars online",
        "cardeal marketplace about",
        "trusted car selling platform",
        "online car marketplace",
        "car buying and selling platform",
        "vehicle marketplace company",
        "car trading platform",
        "about cardeal",
    ],
    alternates: {
    canonical: "https://cardealmarketplace.com/AboutUs",
  },
};
export default function Home() {
    return (
        <>
            <NewCarHero
                title="About Us"
                imageSrc="/HeroSectionsMainImages/Group 71.webp"
                imageAlt="Shiny New Car"
            />
            <OurStorySection />
            <BrandsSection />
            <FAQ />

        </>
    );
}
