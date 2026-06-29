"use client"

import Button from "@/components/Button";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation"; // Use hooks for navigation
import { signOut as appSignOut } from "@/lib/auth";

const navigationItems = [
  { name: "Dashboard", link: "/AdminPanel" },
  { name: "Profile", link: "/AdminPanel/Profile" },
  { name: "Listing Management", link: "/AdminPanel/ListingManagement" },
  { name: "Lease Listings", link: "/AdminPanel/LeaseListingManagement" },
  { name: "Lease Leads", link: "/AdminPanel/LeaseLeadsManagement" },
  { name: "Lease Deal Reservation", link: "/AdminPanel/LeaseDealReservation" },
  { name: "User Management", link: "/AdminPanel/UserManagement" },
  { name: "Leads Management", link: "/AdminPanel/LeadsManagement" },
  { name: "Contact Management", link: "/AdminPanel/ContactManagement" },
  { name: "Finance", link: "/AdminPanel/Finance" },
  { name: "TradeInMyCar", link: "/AdminPanel/TradeInMyCar" },
  // { name: "Lease Deal Management", link: "/AdminPanel/LeaseDealManagement" },
  // { name: "Content Management", link: "/AdminPanel/ContentManagement" },
  // { name: "Instant Cash Offers", link: "/AdminPanel/InstantCashOffers" },
  // { name: "Dealer Management", link: "/AdminPanel/DealerManagement" },
  // { name: "Role Management", link: "/AdminPanel/RoleManagement" },
  // { name: "Monetization", link: "/AdminPanel/Monetization" }
  // Add more navigation items here as needed
];

const SideBar = () => {
  const pathname = usePathname(); // Get the current pathname
  const router = useRouter();

  // Handle admin logout
  const handleLogout = async () => {
    try {
      await appSignOut();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      router.push('/Auth/login');
    }
  };

  return (
    <>
      <div className="fixed left-0 top-0 h-screen w-48 min-w-[192px] bg-[#020615] text-white flex flex-col">
        {/* Logo */}
        <Link href="/" className="py-3 p-1">
          <Image
            src="/logo/Logo 1 (1).png" // Replace with your image path
            alt="Car Deal Marketplace Logo"
            width={130} // Adjust the width as needed
            height={130} // Adjust the height as needed
          />
        </Link>

        {/* Search */}
        <div className="p-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-gray-400" />
            <input
              placeholder="Search"
              className="w-full bg-[#272E46] border-slate-600 text-white placeholder:text-gray-400 rounded-lg pl-10 py-1 focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 mt-5">
          <div className="space-y-1">
            {navigationItems.map((item, index) => {
              const isActive = pathname === item.link; // Check if the current route matches the item's link
              return (
                <Link href={item.link} key={index} passHref>
                  <div
                    className={`flex items-center gap-3 px-3 py-2 text-gray-300 rounded-lg cursor-pointer ${isActive ? "bg-[rgba(120,0,176,0.50)]" : "hover:bg-slate-700"
                      }`}
                  >
                    <div
                      className={`w-4 h-4 rounded ${isActive ? "bg-[#7800B0]" : "bg-gray-500"
                        }`}
                    ></div>
                    <span className="text-[12px]">{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        {/* <div className="p-4 space-y-2 text-xs text-gray-400">
          <div>About</div>
          <div>Privacy & Policy</div>
          <div>Contact</div>
        </div> */}

        {/* Explore More Button */}
        <div className="p-4">
          <Button type="button" onClick={handleLogout} className="w-full bg-purple-600 hover:bg-purple-700">
            Log Out
          </Button>
        </div>
      </div>

      {/* Spacer to offset page content when sidebar is fixed on large screens */}
      <div className="hidden lg:block w-48 min-w-[192px]" aria-hidden="true" />
    </>
  );
};

export default SideBar;
