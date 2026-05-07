"use client"; // This marks the component as client-side

import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPanel = pathname?.startsWith('/AdminPanel') || pathname?.startsWith('/DealerPortal') || pathname?.startsWith('/MyProfile') || pathname?.startsWith('/BrokerPortal'); // Check if it's AdminPanel or portal routes

  return (
    <>
      {/* Render Header and Footer client-side if not Admin Panel */}
      {!isAdminPanel && <Header />}
      <main>{children}</main>
      {!isAdminPanel && <Footer />}
    </>
  );
}
