"use client";

import Image from "next/image";
import { FiEdit2 } from "react-icons/fi";
import { useEffect, useState } from "react";
import { getDealerProfile } from "@/lib/api";
import { useRouter } from "next/navigation";

const Profile = () => {
  const router = useRouter();
  const [dealerInfo, setDealerInfo] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getDealerProfile();
        if (!mounted) return;
        setDealerInfo({
          name: data.name,
          email: data.email,
          phone: data.phone,
          profileImage: data.profileImage || null,
          role: data.role || 'BUYER',
        });
      } catch (err) {
        console.error('Failed to load profile:', err);
        // If unauthorized, redirect to login
        try {
          router.push('/Auth/login');
        } catch { }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, [router]);

  if (loading) {
    return <div className="p-6">Loading profile...</div>;
  }

  if (!dealerInfo) {
    return <div className="p-6">Unable to load profile.</div>;
  }

  return (
    <div className="p-6 rounded-xl bg-white border border-gray-200 space-y-6 w-full max-w-3xl mb-10">
      {/* Profile Picture */}
      <div className="flex flex-col items-start">
        <span className="text-gray-800 font-medium text-sm mb-3">Profile Picture</span>
        <div className="relative w-36 h-36 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center">
          <Image
            src={
              dealerInfo.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(dealerInfo.name || 'D')}`
            }
            alt="Dealership Logo"
            fill
            className="object-contain p-1"
          />
          {/* Static edit icon - non-functional */}
          <div
            className="absolute bottom-2 right-2 flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-gray-200 cursor-not-allowed opacity-50"
            aria-label="Profile image editing disabled"
          >
            <FiEdit2 className="text-gray-400" />
          </div>
        </div>
      </div>

      {/* Name / Phone / Email (read-only) */}
      <div className="flex flex-col w-full max-w-sm gap-5">
        {/* Name */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Name
          </label>
          <div className="relative">
            <input
              type="text"
              value={dealerInfo.name}
              readOnly
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-transparent bg-gray-100 text-gray-800 cursor-default"
            />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Phone Number
          </label>
          <input
            type="tel"
            value={dealerInfo.phone || ''}
            readOnly
            className="w-full px-4 py-2.5 text-sm rounded-lg border border-transparent bg-gray-100 text-gray-800 cursor-default"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-gray-800 font-medium text-sm mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={dealerInfo.email}
            readOnly
            className="w-full px-4 py-2.5 text-sm rounded-lg border border-transparent bg-gray-100 text-gray-800 cursor-default"
          />
        </div>
      </div>
    </div>
  );
};

export default Profile;