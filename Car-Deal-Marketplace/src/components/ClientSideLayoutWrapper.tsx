"use client"; // This marks the component as client-side

import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';

// Dynamically import Header and Footer to be client-side only
const Header = dynamic(() => import('@/components/Header'), { ssr: false });
const Footer = dynamic(() => import('@/components/Footer'), { ssr: false });

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPanel = pathname?.startsWith('/AdminPanel') || pathname?.startsWith('/DealerPortal') || pathname?.startsWith('/MyProfile'); // Check if it's AdminPanel

  return (
    <>
      {/* Render Header and Footer client-side if not Admin Panel */}
      {!isAdminPanel && <Header />}
      <main>{children}</main>
      {!isAdminPanel && <Footer />}
    </>
  );
}
