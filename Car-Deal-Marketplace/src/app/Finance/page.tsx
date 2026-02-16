import FinanceCalculator from "@/app/Finance/components/FinanceCalculator";
import FinanceContactSection from "@/app/Finance/components/FinanceContactSection";
import FinanceFAQs from "@/app/Finance/components/FinanceFaqs";
import FinanceFeatures from "@/app/Finance/components/FinanceFeatures";
import FinanceHero from "@/app/Finance/components/FinanceHero";

export default function Home() {
  return (
    <>
     <FinanceHero />
     <FinanceFeatures />
     <FinanceCalculator />
     <FinanceFAQs />
     <FinanceContactSection />
    </>  
  );
}
