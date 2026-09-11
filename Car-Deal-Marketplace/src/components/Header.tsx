"use client";

import { useState, useEffect, useRef, Fragment } from "react";
import Image from "next/image";
import { Menu, X, User, Phone, ArrowRightLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { RiArrowDropDownLine } from "react-icons/ri";
import { useAuth } from "@/components/AuthProvider";
import { signOut as supabaseSignOut } from "@/lib/auth";
import { getSavedAccounts, saveAccount, setSelectedAccount, SavedAccount } from '@/lib/savedAccounts';
import { supabase } from '@/lib/supabaseClient';
import { fetchMyFavorites, getMyNotifications, markMyNotificationRead, deleteMyNotification, clearMyNotifications } from '@/lib/api';

type NavLink = {
  name: string;
  href: string;
};

const navLinks: {
  buy: NavLink[];
  sell: NavLink[];
  otherLinks: NavLink[];
  services: NavLink[];
} = {
  buy: [
    { name: "All Cars", href: "/AllCars" },
    { name: "Used Cars", href: "/UsedCar" },
    { name: "New Cars", href: "/NewCar" },
    // { name: "Certified Cars", href: "/Certified" },
    // { name: "Start your purchase online", href: "/StartYourOnlinePurchase" },
    // { name: "Dealership near me", href: "/DealershipNearMe" },
  ],
  sell: [
    { name: "Sell my car", href: "/SellMyCar" },
    // { name: "Car values", href: "UsedCarValue" },
    // { name: "Sell my Car FAQS", href: "#" },
    // { name: "Dealership Signup", href: "#" },
    // { name: "Reviews", href: "#" },
  ],
  otherLinks: [
    // { name: "Finance", href: "/Finance" },
    // { name: "Vehicle Description", href: "/CarDealArchive" },
    // { name: "PNL Deals", href: "/PNL" },
    // { name: "About Us", href: "/AboutUs" },
    // { name: "Demo Vehicles", href: "/DemoCars" },
    { name: "Lease Deals", href: "/LeaseDeals" },
    { name: "Shipping", href: "/Shipping" },
    // { name: "Contact Us", href: "/contact-us" },
  ],
  services: [],
  // research: [
  //   { name: "Test drive reviews", href: "/TestDriveReviews" },
  //   { name: "Tips & advice", href: "/TipsAndAdvice" },
  //   { name: "General questions", href: "/GeneralQuestions" },
  //   { name: "Electric Cars", href: "/ElectricCar" },
  //   { name: "Compare Cars", href: "/CompareCar" },
  //   { name: "Price trends", href: "/PriceTrends" },
  //   { name: "Contact Us", href: "/contact-us" },
  // ],
};

interface BackendUser {
  id?: string;
  email?: string;
  name?: string;
  dealerName?: string;
  image?: string;
  role?: string;
}

export default function Header() {
  const { user: sessionUser, loading: sessionLoading, profile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [favoritesList, setFavoritesList] = useState<any[]>([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [backendUser, setBackendUser] = useState<BackendUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const lastScrollYRef = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  const headerHeightRef = useRef(0);
  const scrollThresholdRef = useRef(0);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const favRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifCloseTimeoutRef = useRef<number | null>(null);
  const favCloseTimeoutRef = useRef<number | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<Set<string>>(new Set());
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>([]);
  const [showSavedList, setShowSavedList] = useState(false);

  const getDismissedKey = (userId?: string) => `dismissedNotifications:${userId || 'anon'}`;

  // Load dismissed ids from localStorage for current user
  useEffect(() => {
    try {
      const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
      const key = getDismissedKey(userId);
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        setDismissedNotificationIds(new Set(arr));
      } else {
        setDismissedNotificationIds(new Set());
      }
    } catch (err) {
      setDismissedNotificationIds(new Set());
    }
  }, [sessionUser, backendUser]);

  // Measure header height for scroll threshold
  useEffect(() => {
    const measureHeader = () => {
      if (headerRef.current) {
        const height = headerRef.current.offsetHeight;
        headerHeightRef.current = height;
        scrollThresholdRef.current = height;
      }
    };

    measureHeader();
    window.addEventListener("resize", measureHeader);
    return () => window.removeEventListener("resize", measureHeader);
  }, []);

  // current pathname for active nav highlighting
  const pathname = usePathname ? usePathname() : typeof window !== 'undefined' ? window.location.pathname : '/';
  const isActive = (href: string) => {
    if (!href) return false;
    try {
      return pathname === href || pathname.startsWith(href + '/') || pathname.startsWith(href);
    } catch (e) {
      return false;
    }
  };

  // Check for backend authentication (custom dealer/broker login)
  useEffect(() => {
    const checkBackendAuth = async () => {
      try {
        // Try dealer profile first
        let response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/dealer/profile`, {
          method: 'GET',
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setBackendUser({
            id: data.id,
            email: data.email,
            name: data.name,
            dealerName: data.dealerName,
            image: data.profileImage || data.logo,
            role: (data.role || 'SELLER').toString().toUpperCase(),
          });
        } else {
          // Try broker profile if dealer profile fails
          response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/broker/profile`, {
            method: 'GET',
            credentials: 'include',
          });
          if (response.ok) {
            const data = await response.json();
            setBackendUser({
              id: data.id,
              email: data.email,
              name: data.name,
              dealerName: data.name,
              image: data.profileImage || data.logo,
              role: (data.role || 'BROKER').toString().toUpperCase(),
            });
          }
        }
      } catch {
        console.log("No backend auth session");
      } finally {
        setIsCheckingAuth(false);
      }
    };

    if (!sessionLoading) {
      checkBackendAuth();
    }
  }, [sessionLoading]);

  // Handle scroll to show/hide header (ignores when mobile menu is open
  useEffect(() => {
    const handleScroll = () => {
      if (menuOpen) return;

      const currentScrollY = window.scrollY;
      const lastScrollY = lastScrollYRef.current;
      const threshold = scrollThresholdRef.current;

      // Show header if scrolling up
      if (currentScrollY < lastScrollY) {
        setShowHeader(true);
      }
      // Hide header if scrolling down AND we've scrolled past the header height
      else if (currentScrollY > lastScrollY && currentScrollY > threshold) {
        setShowHeader(false);
      }
      // Show header if we're at the top
      else if (currentScrollY <= threshold) {
        setShowHeader(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  // Handle clicking outside profile menu
  useEffect(() => {
    try {
      const arr = getSavedAccounts();
      setSavedAccounts(arr);
    } catch (e) { }

    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showProfileMenu]);

  // Handle clicking outside favorites dropdown
  useEffect(() => {
    const handleClickOutsideFav = (event: MouseEvent) => {
      if (favRef.current && !favRef.current.contains(event.target as Node)) {
        setFavOpen(false);
      }
    };

    if (favOpen) {
      document.addEventListener('mousedown', handleClickOutsideFav);
    }

    return () => document.removeEventListener('mousedown', handleClickOutsideFav);
  }, [favOpen]);

  // Handle clicking outside notifications dropdown
  useEffect(() => {
    const handleClickOutsideNotif = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };

    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutsideNotif);
    }

    return () => document.removeEventListener('mousedown', handleClickOutsideNotif);
  }, [notifOpen]);

  const loadFavorites = async () => {
    setLoadingFavorites(true);
    try {
      const data = await fetchMyFavorites();
      setFavoritesList(Array.isArray(data) ? data : []);
      setFavoritesLoaded(true);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to load favorites', err);
      setFavoritesList([]);
    } finally {
      setLoadingFavorites(false);
    }
  };

  const loadNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const data = await getMyNotifications();
      // Filter out dismissed ids stored locally (handles role-targeted notifications)
      const arr = Array.isArray(data) ? data : [];
      try {
        const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
        const key = getDismissedKey(userId);
        const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
        const dismissed = raw ? (JSON.parse(raw) as string[]) : [];
        const filtered = arr.filter((n: any) => !dismissed.includes(String(n.id)));
        setNotifications(filtered);
        setDismissedNotificationIds(new Set(dismissed));
      } catch (e) {
        setNotifications(arr);
      }
      setNotificationsLoaded(true);
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to load notifications', err);
      setNotifications([]);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const markRead = async (id: string) => {
    try {
      await markMyNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      try { window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'read', id } })); } catch (e) { }
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to mark read', err);
    }
  };

  const deleteNotif = async (id: string) => {
    try {
      await deleteMyNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      try { window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'deleted', id } })); } catch (e) { }
      // Also record dismissal locally in case notification is role-targeted and cannot be deleted server-side
      try {
        const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
        const key = getDismissedKey(userId);
        const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
        const arr = raw ? JSON.parse(raw) as string[] : [];
        if (!arr.includes(String(id))) arr.push(String(id));
        if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(arr));
        setDismissedNotificationIds(new Set(arr));
      } catch (e) { }
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to delete notification', err);
    }
  };

  const clearAll = async () => {
    try {
      await clearMyNotifications();
      setNotifications([]);
      try { window.dispatchEvent(new CustomEvent('notifications:changed', { detail: { action: 'cleared' } })); } catch (e) { }
      // persist dismissal of currently-visible notifications so role-targeted ones don't reappear
      try {
        const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
        const key = getDismissedKey(userId);
        const arr = Array.from(new Set([...(Array.isArray(notifications) ? notifications.map(n => String(n.id)) : [])]));
        if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(arr));
        setDismissedNotificationIds(new Set(arr));
      } catch (e) { }
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') console.warn('Failed to clear notifications', err);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = async () => {
    // Sign out from Supabase and backend
    try {
      if (sessionUser) {
        await supabaseSignOut();
      }
    } catch (err) {
      console.error('Error signing out from Supabase:', err);
    }

    if (backendUser) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
          method: 'POST',
          credentials: 'include',
        });
      } catch (err) {
        console.warn('Error clearing backend session:', err);
      }
      setBackendUser(null);
    }

    window.location.href = "/";
  };

  // Determine if user is authenticated (either via NextAuth or backend)
  const isAuthenticated = (!!sessionUser) || backendUser !== null;
  const isLoading = sessionLoading || isCheckingAuth;
  const currentUser = sessionUser
    ? {
      name: (sessionUser as any).name || (sessionUser as any).email?.split('@')[0],
      email: (sessionUser as any).email,
      image: (sessionUser as any).avatar_url,
      dealerName: undefined,
    }
    : backendUser;

  const role = (profile && (profile.role || '').toString().toUpperCase()) || (backendUser?.role?.toString().toUpperCase()) || (backendUser ? 'SELLER' : undefined);

  const router = useRouter();

  // Save current user to saved accounts list when authenticated
  useEffect(() => {
    try {
      const activeEmail = currentUser?.email;
      if (!activeEmail) return;
      saveAccount({
        id: (sessionUser as any)?.id || (backendUser as any)?.id,
        email: activeEmail,
        name: currentUser.name || currentUser.dealerName || undefined,
        image: currentUser.image || undefined,
      });
      const arr = getSavedAccounts();
      setSavedAccounts(arr);
    } catch (e) { }
  }, [sessionUser, backendUser]);

  const handleSwitchToAccount = async (a: SavedAccount) => {
    try {
      setShowProfileMenu(false);

      // Try secure one-click restore first (same flow as login page saved-account click).
      try {
        const resp = await fetch(`/api/remember/restore?email=${encodeURIComponent(a.email)}`, { credentials: 'include' });
        if (resp.ok) {
          const json = await resp.json();
          if (json?.session) {
            const { access_token, refresh_token } = json.session;
            const { error } = await (supabase.auth as any).setSession({ access_token, refresh_token });
            if (!error) {
              try { setSelectedAccount(null); } catch (e) { }

              // Role-based navigation after successful restore
              try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

                // Try dealer profile first
                let profileResp = await fetch(`${apiUrl}/dealer/profile`, {
                  method: 'GET',
                  headers: { 'Authorization': `Bearer ${access_token}` },
                });

                if (profileResp.ok) {
                  const profile = await profileResp.json();
                  const userRole = (profile.role || '').toString().toUpperCase();
                  if (userRole === 'ADMIN') {
                    window.location.href = '/AdminPanel';
                  } else if (userRole === 'SELLER') {
                    window.location.href = '/DealerPortal';
                  } else if (userRole === 'BUYER') {
                    window.location.href = '/MyProfile';
                  } else {
                    window.location.href = '/';
                  }
                } else {
                  // Try broker profile
                  profileResp = await fetch(`${apiUrl}/broker/profile`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${access_token}` },
                  });
                  if (profileResp.ok) {
                    window.location.href = '/BrokerPortal/Profile';
                  } else {
                    window.location.href = '/';
                  }
                }
              } catch (e) {
                console.error('Header switch: role-based redirect error', e);
                window.location.href = '/';
              }
              return;
            }
            console.error('Header switch: client setSession failed', error);
          }
        }
      } catch (e) {
        console.error('Header switch: server restore failed', e);
      }

      // Fallback: prefill login with selected account.
      try {
        setSelectedAccount(a);
      } catch (e) { }
      router.push('/Auth/login?switch=1');
    } catch (e) { console.error(e); }
  };

  const handleHeartClick = () => {
    // If not authenticated, go to login
    if (!isAuthenticated) {
      router.push('/Auth/login');
      return;
    }

    // Navigate authenticated users to the Favorites page
    router.push('/MyProfile/Favorite');
  };

  // Load favorites count when authenticated as buyer so we can show a badge
  useEffect(() => {
    if (!isAuthenticated) return;
    if (role !== 'BUYER') return;

    // Load favorites in background (doesn't open dropdown)
    loadFavorites();
    // Also preload notifications so they are available immediately like favorites
    if (!notificationsLoaded && !loadingNotifications) loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, role]);

  // Preload notifications in background when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    if (!notificationsLoaded && !loadingNotifications) loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Listen for favorites changes emitted from other components (optimistic updates)
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        const ce = e as CustomEvent;
        const detail = ce?.detail || {};
        const action = detail.action;
        if (action === 'added' && detail.listing) {
          // Prepend a lightweight local entry unless already present
          const listing = detail.listing;
          setFavoritesList((prev) => {
            if (prev.some((f) => String(f.listing?.id) === String(listing.id))) return prev;
            const newEntry = { id: `local-${listing.id}`, listing };
            return [newEntry, ...prev];
          });
        } else if (action === 'removed' && detail.listingId) {
          const idToRemove = String(detail.listingId);
          setFavoritesList((prev) => prev.filter((f) => String(f.listing?.id) !== idToRemove));
        } else {
          // fallback: refetch to ensure canonical state
          if (!loadingFavorites) loadFavorites();
        }
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') console.warn('favorites:changed handler error', err);
      }
    };

    window.addEventListener('favorites:changed', handler as EventListener);
    return () => window.removeEventListener('favorites:changed', handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingFavorites]);

  // Listen for notifications changes emitted from other components
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        const ce = e as CustomEvent;
        const detail = ce?.detail || {};
        const action = detail.action;
        if (action === 'read' && detail.id) {
          const id = detail.id;
          setNotifications((prev) => prev.map(n => n.id === id ? { ...n, read: true } : n));
        } else if (action === 'deleted' && detail.id) {
          const id = detail.id;
          setNotifications((prev) => prev.filter(n => n.id !== id));
          try {
            const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
            const key = getDismissedKey(userId);
            const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
            const arr = raw ? JSON.parse(raw) as string[] : [];
            if (!arr.includes(String(id))) arr.push(String(id));
            if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(arr));
            setDismissedNotificationIds(new Set(arr));
          } catch (e) { }
        } else if (action === 'cleared') {
          setNotifications([]);
          try {
            const userId = (sessionUser as any)?.id || (backendUser as any)?.id;
            const key = getDismissedKey(userId);
            const arr = Array.from(new Set([...(Array.isArray(notifications) ? notifications.map(n => String(n.id)) : [])]));
            if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(arr));
            setDismissedNotificationIds(new Set(arr));
          } catch (e) { }
        } else {
          // fallback: refetch
          if (!loadingNotifications) loadNotifications();
        }
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') console.warn('notifications:changed handler error', err);
      }
    };

    window.addEventListener('notifications:changed', handler as EventListener);
    return () => window.removeEventListener('notifications:changed', handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingNotifications]);

  const adminMenu = [
    { name: 'Dashboard', href: '/AdminPanel' },
    { name: 'Listing Management', href: '/AdminPanel/ListingManagement' },
    { name: 'User Management', href: '/AdminPanel/UserManagement' },
    { name: 'Leads Management', href: '/AdminPanel/LeadsManagement' },
    { name: 'Contact Management', href: '/AdminPanel/ContactManagement' },
  ];

  const sellerMenu = [
    { name: 'Dashboard', href: '/DealerPortal' },
    { name: 'Profile', href: '/DealerPortal/Profile' },
    { name: 'Listings', href: '/DealerPortal/ListingManagement' },
    { name: 'Leads', href: '/DealerPortal/LeadsManagement' },
  ];

  const buyerMenu = [
    { name: 'Profile', href: '/MyProfile' },
    { name: 'Favorite', href: '/MyProfile/Favorite' },
  ];

  const brokerMenu = [
    { name: 'Profile', href: '/BrokerPortal/Profile' },
    { name: 'Lease Listing', href: '/BrokerPortal/LeaseListingManagement' },
  ];

  const [leaseDealsLink, ...remainingOtherLinks] = navLinks.otherLinks;

  return (
    <header
      ref={headerRef}
      className={`w-full border-b border-gray-200 bg-[#EFE3F5] z-30 sticky top-0 left-0 transition-all duration-300 ${showHeader || menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
    >
      <div className="container max-w-[1500px] mx-auto px-3 sm:px-4 md:px-6 lg:px-6 xl:px-12 2xl:px-20 py-3 lg:py-4 flex justify-start lg:justify-between items-center lg:gap-6 xl:gap-10 relative z-30">
        <div className="shrink-0 mr-3 lg:mr-4 xl:mr-6 z-30 flex items-center">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo/cdn-logo.png"
              alt="Company Logo"
              width={260}
              height={70}
              priority
              className="block cursor-pointer w-40 h-[45px] md:w-[170px] md:h-[47px] lg:w-[180px] lg:h-[50px] xl:w-[200px] xl:h-[55px] 2xl:w-[260px] 2xl:h-[70px]"
            />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center justify-center gap-1 md:gap-2 lg:gap-2 xl:gap-4 2xl:gap-10 flex-1">
          <ul className="flex items-center gap-3 md:gap-4 lg:gap-4 xl:gap-5 text-[#282828] text-[12px] md:text-[14px] lg:text-[18px] xl:text-[15px] 2xl:text-[20px] font-normal font-sans">
            {/* Buy Dropdown (clickable label navigates to /AllCars) */}
            {/* <li className="relative group cursor-pointer z-30">
              <div className="flex items-center gap-1">
                <Link href="/AllCars" className={`hover:text-[#7800B0] transition ${isActive('/AllCars') ? 'text-[#7800B0]' : 'text-[#282828]'}`}>
                  Buy
                </Link>
                <span className={`${isActive('/AllCars') ? 'text-[#7800B0]' : 'text-[#282828]'}`}>
                  <RiArrowDropDownLine size={30} />
                </span>
              </div>
              <ul className="absolute left-0 top-full mt-2 w-44 lg:w-48 2xl:w-56 bg-white border border-gray-300 shadow-lg rounded-xl z-50 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                {navLinks.buy.map((link, idx) => (
                  <Link href={link.href} key={idx}>
                    <li className={`px-3 py-2 hover:bg-[#EFE3F5] cursor-pointer text-[11px] lg:text-[12px] 2xl:text-[14px] ${isActive(link.href) ? 'text-[#7800B0] bg-[#F5E8FB]' : ''}`}>
                      {link.name}
                    </li>
                  </Link>
                ))}
              </ul>
            </li> */}

            {leaseDealsLink && (
              <li className="cursor-pointer transition">
                <Link href={leaseDealsLink.href} className={`hover:text-[#7800B0] ${isActive(leaseDealsLink.href) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>{leaseDealsLink.name}</Link>
              </li>
            )}

            {/* Sell Dropdown */}
            <li className="relative group cursor-pointer z-30">
              <span className={`hover:text-[#7800B0] transition flex items-center ${navLinks.sell.some(l => isActive(l.href)) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>Sell <RiArrowDropDownLine size={30} /></span>
              <ul className="absolute left-0 top-full mt-2 w-44 lg:w-48 2xl:w-56 bg-white border border-gray-300 shadow-lg rounded-xl z-50 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                {navLinks.sell.map((link, idx) => (
                  // Wrap the entire <li> with <Link>
                  <Link href={link.href} key={idx}>
                    <li className={`px-3 py-2 hover:bg-[#EFE3F5] cursor-pointer text-[11px] lg:text-[12px] 2xl:text-[14px] ${isActive(link.href) ? 'text-[#7800B0] bg-[#F5E8FB]' : ''}`}>
                      {link.name}
                    </li>
                  </Link>
                ))}
              </ul>

            </li>

            {/* Non-dropdown Links */}
            {remainingOtherLinks.map((link, idx) => (
              <li key={idx} className="cursor-pointer transition">
                <Link href={link.href} className={`hover:text-[#7800B0] ${isActive(link.href) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>{link.name}</Link>
              </li>
            ))}

            {/* Services Dropdown */}
            {/* <li className="relative group cursor-pointer z-30">
              <div className="flex items-center gap-1">
                <div className={`hover:text-[#7800B0] transition ${navLinks.services.some(s => isActive(s.href)) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>Services</div>
                <span className={`${navLinks.services.some(s => isActive(s.href)) ? 'text-[#7800B0]' : 'text-[#282828]'}`}><RiArrowDropDownLine size={30} /></span>
              </div>
              <ul className="absolute left-0 top-full mt-2 w-44 lg:w-48 2xl:w-56 bg-white border border-gray-300 shadow-lg rounded-xl z-50 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                {navLinks.services.map((s, sIdx) => (
                  <Link href={s.href} key={sIdx}>
                    <li className={`px-3 py-2 hover:bg-[#EFE3F5] rounded-xl cursor-pointer text-[11px] lg:text-[12px] 2xl:text-[14px] ${isActive(s.href) ? 'text-[#7800B0] bg-[#F5E8FB]' : ''}`}>{s.name}</li>
                  </Link>
                ))}
              </ul>
            </li> */}



            {/* Research Dropdown */}
            {/* <li className="relative group cursor-pointer z-30">
              <span className="hover:text-[#7800B0] transition">Research</span>
              <ul className="absolute left-0 top-full mt-2 w-56 bg-white border border-gray-300 shadow-lg rounded-xl z-50 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                {navLinks.research.map((link, idx) => (
                  // Wrap the entire <li> with <Link>
                  <Link href={link.href} key={idx}>
                    <li className="px-4 py-2 hover:bg-[#EFE3F5] cursor-pointer">
                      {link.name}
                    </li>
                  </Link>
                ))}
              </ul>

            </li> */}

          </ul>

        </div>

        {/* Desktop right-side icons & auth (logo left, links center, this right) */}
        <div className="hidden lg:flex items-center gap-2 lg:gap-2 xl:gap-3 2xl:gap-4 ml-3 lg:ml-4 xl:ml-6 z-30">
          <div className="relative" ref={notifRef}
            onMouseEnter={async () => {
              if (notifCloseTimeoutRef.current) {
                window.clearTimeout(notifCloseTimeoutRef.current);
                notifCloseTimeoutRef.current = null;
              }
              if (!isAuthenticated) return;
              setNotifOpen(true);
              if (!notificationsLoaded && !loadingNotifications) await loadNotifications();
            }}
            onMouseLeave={() => {
              if (notifCloseTimeoutRef.current) window.clearTimeout(notifCloseTimeoutRef.current);
              // small delay so user can move pointer to dropdown without it closing
              notifCloseTimeoutRef.current = window.setTimeout(() => {
                setNotifOpen(false);
                notifCloseTimeoutRef.current = null;
              }, 180);
            }}
          >
            <button
              aria-label="Notifications"
              onClick={async () => {
                setNotifOpen((o) => !o);
                if (!notifOpen && !notificationsLoaded && !loadingNotifications) await loadNotifications();
              }}
              className="relative focus:outline-none"
            >
              <div className="w-6 h-6 lg:w-7 lg:h-7 xl:w-8 xl:h-8 relative cursor-pointer transition-all duration-200 hover:scale-120">
                <Image
                  src="/icons/Bell.svg"
                  alt="Notifications"
                  fill
                  className="object-contain mt-1"
                />
              </div>
              {notifications.filter(n => !n.read).length > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {notifications.filter(n => !n.read).length}
                </div>
              )}
            </button>

            {notifOpen && (
              <div className="origin-top-right absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                <div className="p-3 border-b flex items-center justify-between">
                  <span className="font-medium text-black">Notifications</span>
                  <button className="text-sm text-gray-500 hover:underline" onClick={clearAll}>Clear</button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {loadingNotifications ? (
                    <div className="p-4 text-sm text-gray-600">Loading...</div>
                  ) : notifications.length === 0 ? (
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

          <div className="relative" ref={favRef}
            onMouseEnter={async () => {
              if (favCloseTimeoutRef.current) {
                window.clearTimeout(favCloseTimeoutRef.current);
                favCloseTimeoutRef.current = null;
              }
              if (!isAuthenticated) return;
              if (role !== 'BUYER') return;
              setFavOpen(true);
              if (!favoritesLoaded && !loadingFavorites) await loadFavorites();
            }}
            onMouseLeave={() => {
              if (favCloseTimeoutRef.current) window.clearTimeout(favCloseTimeoutRef.current);
              favCloseTimeoutRef.current = window.setTimeout(() => {
                setFavOpen(false);
                favCloseTimeoutRef.current = null;
              }, 180);
            }}
          >
            <div
              className="w-6 h-6 lg:w-7 lg:h-7 xl:w-8 xl:h-8 relative cursor-pointer transition-all duration-200 hover:scale-120"
              onClick={handleHeartClick}
              role="button"
              aria-label="Favorites"
            >
              <Image
                src="/icons/Heart.svg"
                alt="Favorites"
                fill
                className="object-contain"
              />
              {favoritesList.length > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {favoritesList.length}
                </div>
              )}
            </div>

            {favOpen && (
              <div className="origin-top-right absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                <div className="p-3 border-b flex items-center justify-between">
                  <span className="font-medium text-black">Favorites</span>
                  <button className="text-sm text-gray-500 hover:underline" onClick={() => { setFavoritesList([]); setFavOpen(false); }}>Close</button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {loadingFavorites ? (
                    <div className="p-4 text-sm text-gray-600">Loading...</div>
                  ) : favoritesList.length === 0 ? (
                    <div className="p-4 text-sm text-gray-600">No favorites</div>
                  ) : (
                    favoritesList.slice(0, 5).map((f: any) => {
                      const title = `${f.listing?.make || ''} ${f.listing?.model || ''} ${f.listing?.year || ''}`.trim();
                      const truncated = title.length > 20 ? title.slice(0, 20) + '...' : title;
                      return (
                        <Link key={f.id} href={`/AllCars/${f.listing?.id || ''}`}>
                          <div className={`p-3 border-b hover:bg-gray-50 cursor-pointer flex items-center gap-3`} onClick={() => setFavOpen(false)}>
                            <div className="w-14 h-10 bg-gray-100 rounded overflow-hidden shrink-0">
                              {f.listing?.images && f.listing.images.length > 0 ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={f.listing.images[0].imageUrl || f.listing.images[0].url} alt="thumb" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">No image</div>
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm text-gray-800">{truncated}</div>
                              <div className="text-xs text-gray-400">{f.listing?.locationCity || ''} {f.listing?.locationState || ''}</div>
                            </div>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Auth Button or Profile Icon */}
          {isLoading ? (
            <div className="ml-6 flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 xl:w-12 xl:h-12">
              <div className="w-6 h-6 border-2 border-[#7800B0] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : isAuthenticated && currentUser ? (
            <div className="ml-6 relative" ref={profileMenuRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 xl:w-12 xl:h-12 rounded-full border-2 border-[#7800B0] bg-[#7800B0] text-white hover:bg-[#EFE3F5] hover:text-[#7800B0] transition-colors duration-300 overflow-hidden"
              >
                {currentUser.image ? (
                  <Image
                    src={currentUser.image}
                    alt={currentUser.name || currentUser.dealerName || "User"}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={24} />
                )}
              </button>

              {/* Profile Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-300 shadow-lg rounded-xl z-50">
                  <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {currentUser.name || currentUser.dealerName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {currentUser.email}
                      </p>
                    </div>
                    {savedAccounts.length > 0 && (
                      <button
                        onClick={() => setShowSavedList(s => !s)}
                        className="ml-2 p-1 hover:bg-[#EFE3F5] rounded transition"
                        title="Switch profile"
                      >
                        <ArrowRightLeft size={18} className="text-[#7800B0]" />
                      </button>
                    )}
                  </div>
                  {showSavedList && savedAccounts.length > 0 && (
                    <div className="max-h-48 overflow-y-auto border-b border-gray-100">
                      {savedAccounts.filter(a => a.email !== currentUser.email).map((a) => (
                        <div key={a.email} className="px-3 py-2 hover:bg-[#EFE3F5] cursor-pointer flex items-center gap-3" onClick={() => handleSwitchToAccount(a)}>
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 shrink-0">
                            {a.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={a.image} alt={a.name || a.email} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">{(a.name || a.email || '').charAt(0).toUpperCase()}</div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm text-gray-800 truncate">{a.name || a.email}</div>
                            <div className="text-xs text-gray-400 truncate">{a.email}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <ul>
                    {(
                      role === 'ADMIN'
                        ? adminMenu
                        : role === 'SELLER'
                          ? sellerMenu
                          : role === 'BROKER'
                            ? brokerMenu
                            : role === 'BUYER'
                              ? buyerMenu
                              : [{ name: 'Profile', href: '/MyProfile' }]
                    ).map((item) => (
                      <Link href={item.href} key={item.href} onClick={() => setShowProfileMenu(false)}>
                        <li className="px-4 py-2 hover:bg-[#EFE3F5] cursor-pointer text-black">{item.name}</li>
                      </Link>
                    ))}

                    <li
                      className="px-4 py-2 hover:bg-[#EFE3F5] cursor-pointer text-red-600"
                      onClick={handleSignOut}
                    >
                      Sign Out
                    </li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <Link href="/Auth/login" passHref>
              <button className="ml-2 lg:ml-2 xl:ml-4 flex items-center px-2 md:px-2 lg:px-2 xl:px-4 2xl:px-6 py-1.5 lg:py-2 rounded-full border border-[#7800B0] bg-[#7800B0] text-white text-[9px] md:text-[10px] lg:text-[10.5px] xl:text-[12px] 2xl:text-[16px] font-medium hover:bg-[#EFE3F5] hover:border-[#7800B0] hover:text-[#7800B0] transition-colors duration-300 whitespace-nowrap">
                Sign In / Register
              </button>
            </Link>
          )}

          {/* Contact Button */}
          <Link href="/contact-us" passHref>
            <button className="ml-2 lg:ml-2 xl:ml-4 flex items-center justify-center w-10 h-10 lg:w-11 lg:h-11 xl:w-12 xl:h-12 rounded-full border-2 border-[#7800B0] bg-[#7800B0] text-white hover:bg-transparent hover:text-[#7800B0] transition-colors duration-300">
              <Phone size={20} className="lg:size-5 xl:size-6" />
            </button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 lg:hidden z-30 text-[#7800B0]">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center"
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="lg:hidden px-4 pb-4 bg-[#EFE3F5] border-t border-gray-200 z-30 relative">
          <style>{`
            details > summary {
              position: relative;
            }
            details > summary .dropdown-icon {
              transition: transform 0.3s ease-in-out;
            }
            details[open] > summary .dropdown-icon {
              transform: rotate(180deg);
            }
            @keyframes slideDownFade {
              from {
                opacity: 0;
                transform: translateY(-15px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            details > ul {
              max-height: 0;
              overflow: hidden;
              opacity: 0;
              transition: max-height 0.4s ease-in-out, opacity 0.4s ease-in-out;
            }
            details[open] > ul {
              max-height: 1000px;
              opacity: 1;
            }
            details[open] > ul > li {
              animation: slideDownFade 0.4s ease-out both;
            }
            details[open] > ul > li:nth-child(1) { animation-delay: 0.05s; }
            details[open] > ul > li:nth-child(2) { animation-delay: 0.1s; }
            details[open] > ul > li:nth-child(3) { animation-delay: 0.15s; }
            details[open] > ul > li:nth-child(4) { animation-delay: 0.2s; }
            details[open] > ul > li:nth-child(5) { animation-delay: 0.25s; }
          `}</style>
          <ul className="flex flex-col gap-4 mt-4 text-[#282828] text-[16px] font-normal font-sans">
            {leaseDealsLink && (
              <li className="cursor-pointer hover:text-[#7800B0] transition">
                <Link href={leaseDealsLink.href} onClick={closeMenu}>{leaseDealsLink.name}</Link>
              </li>
            )}
            {[
              // 'buy',
              'sell',
            ].map((section, idx) => (
              <li key={idx}>
                <details>
                  <summary className="hover:text-[#7800B0] cursor-pointer flex items-center justify-between">
                    <span className={`${navLinks[section as keyof typeof navLinks].some((l: any) => isActive(l.href)) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>
                      {section.charAt(0).toUpperCase() + section.slice(1)}
                    </span>
                    <RiArrowDropDownLine className="ml-1 text-4xl dropdown-icon" />
                  </summary>
                  <ul className="ml-4 mt-2">
                    {(navLinks[section as keyof typeof navLinks] || []).map((link, idx) => (
                      <li
                        key={idx}
                        className={`py-1 cursor-pointer ${isActive(link.href) ? 'text-[#7800B0]' : 'hover:text-[#7800B0]'}`}
                      >
                        <Link href={link.href} onClick={closeMenu}>
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
            {/* Non-dropdown Links */}
            {remainingOtherLinks.map((link, idx) => (
              <li key={idx} className="cursor-pointer hover:text-[#7800B0] transition">
                <Link href={link.href} onClick={closeMenu}>{link.name}</Link>
              </li>
            ))}

            {/* Services Dropdown - Mobile */}
            {navLinks.services.length > 0 && (
              <li>
                <details>
                  <summary className="hover:text-[#7800B0] cursor-pointer flex items-center justify-between">
                    <span className={`${navLinks.services.some((s) => isActive(s.href)) ? 'text-[#7800B0]' : 'text-[#282828]'}`}>Services</span>
                    <RiArrowDropDownLine className="ml-1 text-4xl dropdown-icon" />
                  </summary>
                  <ul className="ml-4 mt-2">
                    {navLinks.services.map((s, sIdx) => (
                      <li key={sIdx} className={`py-1 cursor-pointer ${isActive(s.href) ? 'text-[#7800B0]' : 'hover:text-[#7800B0]'}`}>
                        <Link href={s.href} onClick={closeMenu}>{s.name}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            )}


          </ul>

          <div className="flex items-center gap-4 mt-4">
            <div className="w-8 h-8 relative cursor-pointer">
              <Image
                src="/icons/Bell.svg"
                alt="Notifications"
                fill
                className="object-contain"
              />
            </div>
            <div className="w-8 h-8 relative cursor-pointer" onClick={handleHeartClick} role="button" aria-label="Favorites">
              <Image
                src="/icons/Heart.svg"
                alt="Favorites"
                fill
                className="object-contain"
              />
              {favoritesList.length > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {favoritesList.length}
                </div>
              )}
            </div>
          </div>

          {menuOpen && favOpen && (
            <div className="mt-3 bg-white border border-gray-200 rounded shadow p-2">
              {loadingFavorites ? (
                <div className="p-2 text-sm text-gray-600">Loading...</div>
              ) : favoritesList.length === 0 ? (
                <div className="p-2 text-sm text-gray-600">No favorites</div>
              ) : (
                favoritesList.slice(0, 5).map((f: any) => {
                  const title = `${f.listing?.make || ''} ${f.listing?.model || ''} ${f.listing?.year || ''}`.trim();
                  const truncated = title.length > 20 ? title.slice(0, 20) + '...' : title;
                  return (
                    <Link key={f.id} href={`/CarDealArchive/${f.listing?.id || ''}`} onClick={closeMenu}>
                      <div className="flex items-center gap-3 p-2 border-b last:border-b-0">
                        <div className="w-14 h-10 bg-gray-100 rounded overflow-hidden shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {f.listing?.images && f.listing.images.length > 0 ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={f.listing.images[0].imageUrl || f.listing.images[0].url} alt="thumb" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">No image</div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm text-gray-800">{truncated}</div>
                        </div>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          )}

          {/* Mobile Auth Section */}
          {isLoading ? (
            <div className="mt-4 flex justify-center">
              <div className="w-8 h-8 border-2 border-[#7800B0] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : isAuthenticated && currentUser ? (
            <div className="mt-4 border-t border-gray-200 pt-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-2 border-[#7800B0] bg-[#7800B0] text-white overflow-hidden">
                  {currentUser.image ? (
                    <Image
                      src={currentUser.image}
                      alt={currentUser.name || currentUser.dealerName || "User"}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={24} />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {currentUser.name || currentUser.dealerName}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {currentUser.email}
                  </p>
                </div>
                {savedAccounts.length > 0 && (
                  <button
                    onClick={() => setShowSavedList(s => !s)}
                    className="ml-2 p-2 hover:bg-[#EFE3F5] rounded transition"
                    title="Switch profile"
                  >
                    <ArrowRightLeft size={20} className="text-[#7800B0]" />
                  </button>
                )}
              </div>
              {showSavedList && savedAccounts.length > 0 && (
                <div className="mt-3 max-h-48 overflow-y-auto bg-transparent rounded">
                  {savedAccounts.filter(a => a.email !== currentUser.email).map((a) => (
                    <div key={a.email} className="px-3 py-2 hover:bg-[#EFE3F5] cursor-pointer flex items-center gap-3" onClick={() => {
                      handleSwitchToAccount(a);
                      closeMenu();
                    }}>
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 shrink-0">
                        {a.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.image} alt={a.name || a.email} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">{(a.name || a.email || '').charAt(0).toUpperCase()}</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-gray-800 truncate">{a.name || a.email}</div>
                        <div className="text-xs text-gray-400 truncate">{a.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <ul className="space-y-2">
                {(
                  role === 'ADMIN'
                    ? adminMenu
                    : role === 'SELLER'
                      ? sellerMenu
                      : role === 'BROKER'
                        ? brokerMenu
                        : role === 'BUYER'
                          ? buyerMenu
                          : [{ name: 'Profile', href: '/MyProfile' }]
                ).map((item) => (
                  <Link href={item.href} key={item.href} onClick={closeMenu}>
                    <li className="py-2 hover:text-[#7800B0] text-black cursor-pointer">{item.name}</li>
                  </Link>
                ))}
              </ul>
              <button
                className="mt-4 w-full px-6 py-2 rounded-full border bg-red-600 text-white text-[16px] font-medium hover:bg-red-700 transition"
                onClick={() => {
                  closeMenu();
                  handleSignOut();
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link href="/Auth/login" passHref>
              <button
                className="mt-4 w-full px-6 py-2 rounded-full border bg-[#7800B0] text-white text-[16px] font-medium hover:bg-[#EFE3F5] hover:border-[#7800B0] hover:text-[#7800B0] transition"
                onClick={closeMenu}
              >
                Sign In / Register
              </button>
            </Link>
          )}

          {/* Mobile Contact Button */}
          <Link href="/contact-us" passHref>
            <button
              className="mt-4 w-full flex items-center justify-center px-6 py-2 rounded-full border-2 border-[#7800B0] bg-[#7800B0] text-white text-[16px] font-medium hover:bg-transparent hover:text-[#7800B0] transition"
              onClick={closeMenu}
            >
              <Phone size={20} className="mr-2" />
              Contact Us
            </button>
          </Link>
        </div>
      )}
    </header>
  );
}
