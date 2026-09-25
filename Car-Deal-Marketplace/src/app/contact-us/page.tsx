import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Car Deal Marketplace | Get in Touch",
  description:
    "Contact Car Deal Marketplace for help with buying, selling, financing, leasing, or shipping vehicles. Our team is here to answer your questions and provide expert support.",
    alternates: {
    canonical: "https://cardealmarketplace.com/contact-us",
  },
};

export default function ContactUsPage() {
  return <ContactForm />;
}
