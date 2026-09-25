import type { Metadata } from "next";
import TermsContent from "./TermsContent";

export const metadata: Metadata = {
  title: "Terms & Conditions | Car Deal Marketplace",
  description:
    "Read the Terms & Conditions of Car Deal Marketplace to understand our platform policies, user responsibilities, service terms and legal guidelines.",
  keywords: ["used cars in Pakistan", "car marketplace online", "sell car fast"],
  alternates: {
    canonical: "https://cardealmarketplace.com/terms-and-condition",
  },
};

export default function TermsAndConditionsPage() {
  return <TermsContent />;
}
