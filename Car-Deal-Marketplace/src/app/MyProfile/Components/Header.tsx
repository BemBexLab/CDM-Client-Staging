"use client";

import { useEffect, useState } from "react";
import { Bell, MessageSquare, Heart } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getDealerProfile } from "@/lib/api";
import {
  getMyNotifications,
  markMyNotificationRead,
  deleteMyNotification,
  clearMyNotifications,
} from "@/lib/api";
import { signOut as supabaseSignOut } from "@/lib/auth";
import { logoutDealer } from "@/lib/api";

type DealerProfile = { name?: string; email?: string; profileImage?: string };

const Header = ({ onToggleSidebar }: { onToggleSidebar?: () => void }) => {
  const [dealerInfo, setDealerInfo] = useState<DealerProfile>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const pathname = usePathname();

  const unreadCount = notifications.filter(n => !n.read).length;

  const loadNotifications = async () => {
    Bell
    try {
      const data = await getMyNotifications();
      if (process.env.NODE_ENV !== 'production') console.log('MyProfile Header: loadNotifications ->', data);
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to load notifications', err);
    }
  };

  const markRead = async (id: string) => {
    try {
      await markMyNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to mark read', err);
    }
  };

  const deleteNotif = async (id: string) => {
    try {
      await deleteMyNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to delete notification', err);
    }
  };

  const clearAll = async () => {
    try {
      await clearMyNotifications();
      setNotifications([]);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to clear notifications', err);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const profile = await getDealerProfile(); // cookie is sent by the fetch in api.ts
        if (mounted) setDealerInfo(profile);
      } catch (err: any) {
        // Likely 401 when not logged in; keep header usable
        if (process.env.NODE_ENV !== "production") {
          console.warn("Dealer profile not available:", err?.message || err);
        }
      }
    })();
    // load notifications for the current user to show unread badge
    loadNotifications();
    return () => {
      mounted = false;
    };
  }, []);

  const displayName = dealerInfo.name || dealerInfo.email || "Dealer";

  const getInitials = (nameOrEmail: string) => {
    if (!nameOrEmail) return "D";
    const parts = nameOrEmail.split(/\s+|@/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  const handleSignOut = async () => {
    try {
      await supabaseSignOut();
    } catch (err) {
      console.error("Error signing out from Supabase:", err);
    }

    try {
      await logoutDealer();
    } catch (err) {
      console.warn("Error clearing backend session:", err);
    }

    window.location.href = "/";
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo/cdn-logo.png"
              alt="Car Deal Marketplace Logo"
              width={140}
              height={140}
              className="object-contain"
              unoptimized
            />
          </Link>
          <nav className="hidden sm:flex items-center gap-3">
            <Link href="/" className={`px-3 py-2 rounded text-sm ${pathname === '/' ? 'text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}>
              Home
            </Link>
            <Link href="/MyProfile/Favorite" className={`px-3 py-2 rounded text-sm ${pathname === '/MyProfile/Favorite' ? 'text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}>
              Favorites
            </Link>
            <Link href="/MyProfile" className={`px-3 py-2 rounded text-sm ${pathname === '/MyProfile' ? 'text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}>
              Profile
            </Link>
          </nav>

        </div>

        <div className="flex items-center gap-4">
          {/* <div className="flex items-center gap-2 text-sm">
            <span className="text-purple-600 font-medium">Yearly</span>
            <span className="text-gray-500">Monthly</span>
            <span className="text-gray-500">Weekly</span>
            <span className="text-gray-500">Daily</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 border border-gray-300 rounded">
            <span className="text-sm">May 21, 2021</span>
          </div> */}

          <div className="flex items-center gap-3">
            {/* nav moved to left */}
            {/* <div className="relative">
              <button
                aria-label="Notifications"
                onClick={async () => {
                  setNotifOpen(!notifOpen);
                  if (!notifOpen) await loadNotifications();
                }}
                className="relative focus:outline-none"
              >
                <Bell className="w-5 h-5 text-gray-400" />
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                    {unreadCount}
                  </div>
                )}
              </button>

              {notifOpen && (
                <div className="origin-top-right absolute right-0 mt-10 w-80 bg-white border border-gray-200 rounded shadow-lg z-50">
                  <div className="p-3 border-b flex items-center justify-between">
                    <span className="font-medium text-black">Notifications</span>
                    <button className="text-sm text-gray-500 hover:underline" onClick={clearAll}>Clear</button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-sm text-gray-600">No notifications</div>
                    ) : (
                      notifications.map((n: any) => (
                        <div key={n.id} className={`p-3 border-b hover:bg-gray-50 cursor-default ${n.read ? 'bg-white' : 'bg-gray-50'}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="text-sm text-gray-800">{n.message}</div>
                              {!n.read && (
                                <div className="mt-2">
                                  <button className="text-xs text-purple-600" onClick={() => markRead(n.id)}>Mark read</button>
                                </div>
                              )}
                            </div>
                            <div className="ml-2 text-right">
                              <div className="text-xs text-gray-400">{new Date(n.createdAt || n.created_at || n.created).toLocaleString()}</div>
                              <button onClick={() => deleteNotif(n.id)} className="ml-2 text-xs text-red-500 hover:text-red-700">✕</button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div> */}
            <span className="text-sm text-gray-600 hidden sm:inline">
              Hello, <span className="font-medium">{displayName}</span>
            </span>

            {/* Profile avatar: image when available, initials fallback */}
            <div className="ml-2 flex items-center gap-2">
              <Link href="/MyProfile">
                {dealerInfo.profileImage ? (
                  <Image
                    src={dealerInfo.profileImage}
                    alt={`${displayName} profile`}
                    width={36}
                    height={36}
                    className="rounded-full object-cover border border-gray-200"
                    unoptimized
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-700 border border-gray-200">
                    {getInitials(displayName)}
                  </div>
                )}
              </Link>
              <button
                onClick={handleSignOut}
                className="text-sm text-red-600 hover:underline"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
