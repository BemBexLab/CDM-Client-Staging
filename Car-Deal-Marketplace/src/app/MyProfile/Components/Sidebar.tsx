"use client";

import Button from "@/components/Button";
import { Search, Lock, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

const navigationItems = [
  { name: "Favorites", link: "/MyProfile/Favorite" },
  // { name: "Invite", link: "/MyProfile/Invite" },
  // { name: "Listing Management", link: "/MyProfile/ListingManagement", requiresDealer: true },
  // { name: "Bulk Upload", link: "/MyProfile/BulkUploading", requiresDealer: true },
  // { name: "Leads Management", link: "/MyProfile/LeadsManagement" },
  // { name: "Contact Management", link: "/MyProfile/ContactManagement" },
  // { name: "HomePage", link: "/" },
  // { name: "Content Management", link: "/AdminPanel/ContentManagement" },
  // { name: "Instant Cash Offers", link: "/AdminPanel/InstantCashOffers" },
  // { name: "Dealer Management", link: "/AdminPanel/DealerManagement" },
  // { name: "Role Management", link: "/AdminPanel/RoleManagement" },
  // { name: "Monetization", link: "/AdminPanel/Monetization" },
  // Add more navigation items here as needed
];

const SideBar = ({ mobile }: { mobile?: boolean } = {}) => {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [dealerId, setDealerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: userData } = await supabase
            .from('users')
            .select('role, dealer_id')
            .eq('id', user.id)
            .single();

          if (userData) {
            setUserRole(userData.role);
            setDealerId(userData.dealer_id);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const isLocked = (item: typeof navigationItems[0]) => {
    if (!item.requiresDealer) return false;
    // Lock if user is a buyer without a dealer connection
    return userRole === 'BUYER' && !dealerId;
  };

  return (
    <div className={`${mobile ? 'w-full' : 'w-48'} bg-[#020615] text-white flex flex-col h-full`}>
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
      {/* <div className="p-2">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3 text-gray-400" />
          <input
            placeholder="Search"
            className="w-full bg-[#272E46] border-slate-600 text-white placeholder:text-gray-400 rounded-lg pl-10 py-1 focus:outline-none focus:ring-2 focus:ring-[#7800B0]"
          />
        </div>
      </div> */}

      {/* Navigation */}
      <nav className="flex-1 mt-5">
        <div className="space-y-1">
          {navigationItems.map((item, index) => {
            const isActive = pathname === item.link;
            const locked = isLocked(item);

            if (locked) {
              return (
                <div
                  key={index}
                  className="flex items-center gap-3 px-3 py-2 text-gray-500 rounded-lg cursor-not-allowed opacity-60"
                  title="Connect with a dealer to access this feature"
                >
                  <div className="w-4 h-4 rounded bg-gray-600"></div>
                  <span className="text-[12px] flex-1">{item.name}</span>
                  <Lock className="w-3 h-3" />
                </div>
              );
            }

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

      {/* Profile Button */}
      <div className="p-4">
        <Link href="/MyProfile">
          <Button className={`w-full ${pathname === "/MyProfile"
              ? "bg-purple-600 hover:bg-purple-700"
              : "bg-purple-600 hover:bg-purple-700"
            }`}>
            <User className="w-4 h-4 mr-2 inline-block" />
            PROFILE
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default SideBar;
