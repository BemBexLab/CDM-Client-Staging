import { Geist, Geist_Mono, Inter } from "next/font/google";
import "../app/globals.css";
import LayoutWrapper from "@/components/LayoutWrapper";
import { AuthProvider } from "@/components/AuthProvider";
import MaintenanceBanner from "@/components/MaintenanceBanner";
import CookieConsent from "@/components/CookieConsent";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata = {
  title: "Car Deal MarketPlace",
  description: "Find and compare new, used, and certified cars with Car Deal Marketplace — your one-stop platform for car buying, financing, reviews, and dealership deals.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} antialiased`}>
        {/* <MaintenanceBanner> */}
          <AuthProvider>
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
            <CookieConsent />
          </AuthProvider>
        {/* </MaintenanceBanner> */}
      </body>
    </html>
  );
}
