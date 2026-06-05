"use client";

import Button from "@/components/Button";
import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation"; // Use this hook instead of useRouter

const navigationItems = [
  { name: "Dashboard", link: "/DealerPortal" },
  { name: "Profile", link: "/DealerPortal/Profile" },
  { name: "Listings Management", link: "/DealerPortal/ListingManagement" },
  { name: "Lease Listings", link: "/DealerPortal/LeaseListingManagement" },
  { name: "Bulk Upload", link: "/DealerPortal/BulkUploading" },
  { name: "Leads Management", link: "/DealerPortal/LeadsManagement" },
  { name: "Lease Leads", link: "/DealerPortal/LeaseDealsLeads" },
  { name: "Finance", link: "/DealerPortal/Finance" },
  { name: "SFTP", link: "/DealerPortal/SFTP" },
  { name: "User Management", link: "/DealerPortal/UserManagement" },
  // { name: "Contact Management", link: "/DealerPortal/ContactManagement" },
  // { name: "HomePage", link: "/" },
  // { name: "Content Management", link: "/AdminPanel/ContentManagement" },
  // { name: "Instant Cash Offers", link: "/AdminPanel/InstantCashOffers" },
  // { name: "Dealer Management", link: "/AdminPanel/DealerManagement" },
  // { name: "Role Management", link: "/AdminPanel/RoleManagement" },
  // { name: "Monetization", link: "/AdminPanel/Monetization" },
  // Add more navigation items here as needed
];

const SideBar = () => {
  const pathname = usePathname(); // Get the current pathname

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
                    className={`flex items-center gap-3 px-3 py-2 text-gray-300 rounded-lg cursor-pointer ${isActive
                      ? "bg-[rgba(120,0,176,0.50)]"
                      : "hover:bg-slate-700"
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
        {/* <div className="p-4">
          <Button className="w-full bg-purple-600 hover:bg-purple-700">
            EXPLORE MORE
          </Button>
        </div> */}
      </div>

      {/* Spacer to offset page content when sidebar is fixed on large screens */}
      <div className="hidden lg:block w-48 min-w-[192px]" aria-hidden="true" />
    </>
  );
};

export default SideBar;
