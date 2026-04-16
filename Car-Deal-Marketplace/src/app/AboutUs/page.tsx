import NewCarHero from "@/app/NewCar/components/NewCarHero";
import OurStorySection from "./components/OurStorySection";
import BrandsSection from "./components/BrandsSection";
import FAQ from "./components/FAQs";
export const metadata = {
    title: "About Us – CarDeal Marketplace | Buy & Sell Cars Online",
    description:
        "Learn about CarDeal Marketplace, a trusted platform to buy and sell cars online. Discover our mission to make car trading simple, fast, and secure.",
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
