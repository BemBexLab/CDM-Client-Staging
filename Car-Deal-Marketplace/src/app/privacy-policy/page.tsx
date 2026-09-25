import type { Metadata } from "next";
import PrivacyContent from "./PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy Policy | Car Deal Marketplace",
  description:
    "Review the Privacy Policy of Car Deal Marketplace to learn how we collect, use, store, and protect your personal information while using our website and services.",
  keywords: ["used cars in Pakistan", "car marketplace online", "sell car fast"],
  alternates: {
    canonical: "https://cardealmarketplace.com/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return <PrivacyContent />;
}
