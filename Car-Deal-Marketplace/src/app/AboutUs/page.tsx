import NewCarHero from "@/app/NewCar/components/NewCarHero";
import OurStorySection from "./components/OurStorySection";
import BrandsSection from "./components/BrandsSection";
import FAQ from "./components/FAQs";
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
