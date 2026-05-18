"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import Image from "next/image";
import { getBrokerProfile } from "@/lib/api";
import {
  getMyNotifications,
  markMyNotificationRead,
  deleteMyNotification,
  clearMyNotifications,
} from "@/lib/api";

type BrokerProfile = { name?: string; email?: string; profileImage?: string };

const Header = () => {
  const [brokerInfo, setBrokerInfo] = useState<BrokerProfile>({});
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const loadNotifications = async () => {
    try {
      const data = await getMyNotifications();
      console.log('BrokerPortal: loadNotifications response:', { data, type: typeof data, isArray: Array.isArray(data) });
      let notifArray = [];
      if (Array.isArray(data)) {
        notifArray = data;
      } else if (data && typeof data === 'object' && Array.isArray(data.data)) {
        notifArray = data.data;
      } else if (data && typeof data === 'object') {
        console.warn('Unexpected data format:', data);
        notifArray = [];
      }
      setNotifications(notifArray);
    } catch (err: any) {
      console.error('Failed to load broker notifications:', { error: err?.message || err, status: err?.status });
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

  const getInitials = (nameOrEmail: string) => {
    if (!nameOrEmail) return "B";
    const parts = nameOrEmail.split(/\s+|@/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const profile = await getBrokerProfile();
        if (mounted) setBrokerInfo(profile);
      } catch (err: any) {
        if (process.env.NODE_ENV !== "production") {
          console.warn("Broker profile not available:", err?.message || err);
        }
      }
    })();
    loadNotifications();

    // Poll for notifications every 30 seconds
    const pollInterval = setInterval(() => {
      console.log('Polling broker notifications...');
      loadNotifications();
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(pollInterval);
    };
  }, []);

  const displayName = brokerInfo.name || brokerInfo.email || "Broker";

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Broker Portal</h1>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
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
                    <span className="font-medium">Notifications</span>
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
            </div>
            <span className="text-sm text-gray-600">
              Hello, <span className="font-medium">{displayName}</span>
            </span>

            <div className="ml-2">
              {brokerInfo.profileImage ? (
                <Image
                  src={brokerInfo.profileImage}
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
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
