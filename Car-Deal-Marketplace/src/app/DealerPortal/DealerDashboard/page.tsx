"use client";

import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BsFileTextFill, BsPeopleFill } from "react-icons/bs";
import { GiMoneyStack } from "react-icons/gi";
import { RiUserStarLine } from "react-icons/ri";

import { useDealerPortal } from "../DealerPortalContext";

const FILTERS = ["yearly", "monthly", "weekly", "daily"] as const;

type FilterType = (typeof FILTERS)[number];

type SeriesPoint = {
  label: string;
  count: number;
};

type StatCardProps = {
  title: string;
  subtitle: string;
  value: string;
  badge: string;
  icon: ReactNode;
  iconBg: string;
  cardBg: string;
  emphasized?: boolean;
};

function StatCard({
  title,
  subtitle,
  value,
  badge,
  icon,
  iconBg,
  cardBg,
  emphasized,
}: StatCardProps) {
  return (
    <div className="group relative min-w-0 flex-1 overflow-hidden rounded-[18px] p-4 sm:p-5 lg:p-6">
      <div
        className="absolute inset-0"
        style={{
          background: emphasized
            ? "linear-gradient(135deg, #F0D8FF 0%, #F3E9FF 100%)"
            : `radial-gradient(circle at top right, #ffffff 0%, #ffffff 18%, ${cardBg} 100%)`,
        }}
      />
      <div className="relative flex min-h-[150px] flex-col">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] text-lg text-white shadow-sm sm:h-12 sm:w-12 sm:text-xl"
            style={{ background: iconBg }}
          >
            {icon}
          </div>
          <div className="pt-0.5">
            <div className="text-lg font-semibold text-[#121826] sm:text-xl">
              {title}
            </div>
            <div className="mt-1 text-sm font-medium text-[#8E93A6]">
              {subtitle}
            </div>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-end gap-3 sm:gap-4">
          <span className="text-[32px] font-semibold leading-none text-[#101828] sm:text-[42px]">
            {value}
          </span>
          <span className="mb-1 inline-flex items-center rounded-full border border-[#C88AEF] bg-[#F3DDFD] px-2.5 py-1 text-xs font-medium leading-none text-[#8F14D5] sm:text-sm">
            {badge}
          </span>
        </div>
      </div>
    </div>
  );
}

function SeriesTooltip({
  active,
  payload,
  label,
  tone,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  tone: "purple" | "green";
}) {
  if (!active || !payload?.length) return null;

  const currentValue = Number(payload[0].value || 0);

  return (
    <div className="rounded-2xl border border-[#EDE8F5] bg-white px-4 py-3 shadow-[0_10px_30px_rgba(16,24,40,0.10)]">
      <div className="text-sm font-medium uppercase tracking-[0.04em] text-[#8F9098]">
        {label}
      </div>
      <div className="mt-1 flex items-center gap-3">
        <div className="text-[22px] font-semibold text-[#1F2430]">
          {currentValue.toLocaleString()}
        </div>
        <div
          className={`rounded-md px-2 py-1 text-[12px] font-semibold ${tone === "green"
              ? "bg-[#DDF5E4] text-[#2E9B53]"
              : "bg-[#F3DDFD] text-[#8F14D5]"
            }`}
        >
          Live
        </div>
      </div>
    </div>
  );
}

const DealerDashboard = () => {
  const {
    listings,
    listingsLoading,
    listingsError,
    leads,
    leadsLoading,
    leadsError,
    dealerProfile,
    dealerProfileLoading,
    dealerProfileError,
    refetchAll,
  } = useDealerPortal();

  const [listingsFilter, setListingsFilter] = useState<FilterType>("monthly");
  const [leadsFilter, setLeadsFilter] = useState<FilterType>("daily");

  const loading = listingsLoading || leadsLoading || dealerProfileLoading;

  const stats = useMemo(() => {
    const activeListings = listings.filter((listing) => normalizeStatus(listing?.status) === "active").length;
    const soldListings = listings.filter((listing) => normalizeStatus(listing?.status) === "sold").length;
    const archivedListings = listings.filter((listing) => normalizeStatus(listing?.status) === "archived").length;
    const inventoryValue = listings.reduce((total, listing) => total + safeNumber(listing?.price), 0);

    return {
      totalListings: listings.length,
      totalLeads: leads.length,
      activeListings,
      soldListings,
      archivedListings,
      inventoryValue,
      recentListings: countRecentItems(listings, 30),
      recentLeads: countRecentItems(leads, 30),
    };
  }, [listings, leads]);

  const listingsSeries = useMemo(
    () => buildSeriesFromItems(listings, listingsFilter),
    [listings, listingsFilter]
  );

  const leadsSeries = useMemo(
    () => buildSeriesFromItems(leads, leadsFilter),
    [leads, leadsFilter]
  );

  const statCards: StatCardProps[] = [
    {
      title: "Your Listings",
      subtitle: "Listings synced from the backend",
      value: String(stats.totalListings),
      badge: `${stats.recentListings} in 30d`,
      icon: <BsFileTextFill size={20} />,
      iconBg: "linear-gradient(180deg, #8B11E2 0%, #6F00B4 100%)",
      cardBg: "#F3F4F6",
      emphasized: true,
    },
    {
      title: "Your Leads",
      subtitle: "Leads loaded from your dealer account",
      value: String(stats.totalLeads),
      badge: `${stats.recentLeads} in 30d`,
      icon: <BsPeopleFill size={20} />,
      iconBg: "linear-gradient(180deg, #8B11E2 0%, #6F00B4 100%)",
      cardBg: "#F3F4F6",
    },
    {
      title: "Active Listings",
      subtitle: "Currently available inventory",
      value: loading ? "..." : String(stats.activeListings),
      badge: `${stats.soldListings} sold`,
      icon: <RiUserStarLine size={20} />,
      iconBg: "linear-gradient(180deg, #8B11E2 0%, #6F00B4 100%)",
      cardBg: "#F3F4F6",
    },
    {
      title: "Inventory Value",
      subtitle: "Sum of listing prices",
      value: formatCurrency(stats.inventoryValue),
      badge: `${stats.archivedListings} archived`,
      icon: <GiMoneyStack size={20} />,
      iconBg: "linear-gradient(180deg, #8B11E2 0%, #6F00B4 100%)",
      cardBg: "#F3F4F6",
    },
  ];

  const hasAnyError = Boolean(listingsError || leadsError || dealerProfileError);

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-sm font-medium uppercase tracking-[0.18em] text-[#8E93A6]">
            Dealer Portal
          </div>
          <h2 className="mt-2 text-3xl font-semibold text-[#101828] sm:text-4xl">
            {dealerProfile?.name ? `Welcome back, ${dealerProfile.name}` : "Dealer Dashboard"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#667085] sm:text-[15px]">
            Live inventory and lead counts are pulled from the dealer backend and refreshed in the shared portal context.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void refetchAll();
            }}
            className="rounded-full border border-[#D7C5EA] bg-white px-4 py-2 text-sm font-medium text-[#7B12D8] shadow-sm transition-colors hover:bg-[#F8F1FF]"
          >
            Refresh data
          </button>
          <div className="rounded-full bg-[#F3DDFD] px-4 py-2 text-sm font-medium text-[#7B12D8]">
            {loading ? "Syncing" : "Live"}
          </div>
        </div>
      </div>

      {hasAnyError ? (
        <div className="mb-6 rounded-2xl border border-[#F3C6C6] bg-[#FFF5F5] p-4 text-sm text-[#9B2C2C]">
          {listingsError ? <div>Listings: {listingsError}</div> : null}
          {leadsError ? <div>Leads: {leadsError}</div> : null}
          {dealerProfileError ? <div>Profile: {dealerProfileError}</div> : null}
        </div>
      ) : null}

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-[18px] border border-[#ECE8F3] bg-white px-5 py-5 shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
          <div className="mb-3 flex items-start justify-between gap-4">
            <div>
              <div className="text-[16px] font-medium text-[#9AA0AE]">
                Your Listings
              </div>
              <div className="mt-1 text-[56px] font-semibold leading-none text-[#101828]">
                {loading ? "..." : stats.totalListings}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px]">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setListingsFilter(filter)}
                  className={`rounded-sm px-2 py-1 font-medium capitalize transition-colors ${listingsFilter === filter
                      ? "bg-[#F1E8FF] text-[#7D17DD]"
                      : "text-[#777C87] hover:bg-[#F5F0FB]"
                    }`}
                >
                  {capitalize(filter)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={listingsSeries} margin={{ top: 8, right: 18, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="dealerListingsBars" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E7CCFF" stopOpacity={1} />
                    <stop offset="100%" stopColor="#7B12D8" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#E9D8FA" strokeDasharray="5 8" />
                <XAxis dataKey="label" tick={{ fill: "#6B7280", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "rgba(120,0,176,0.03)" }}
                  content={(tooltipProps: any) => (
                    <SeriesTooltip {...tooltipProps} tone="purple" />
                  )}
                />
                <Bar dataKey="count" fill="url(#dealerListingsBars)" radius={[8, 8, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[18px] border border-[#ECE8F3] bg-white px-5 py-5 shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
          <div className="mb-3 flex items-start justify-between gap-4">
            <div>
              <div className="text-[16px] font-medium text-[#9AA0AE]">
                Your Leads
              </div>
              <div className="mt-1 text-[56px] font-semibold leading-none text-[#101828]">
                {loading ? "..." : stats.totalLeads}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px]">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setLeadsFilter(filter)}
                  className={`rounded-sm px-2 py-1 font-medium capitalize transition-colors ${leadsFilter === filter
                      ? "bg-[#F1E8FF] text-[#7D17DD]"
                      : "text-[#777C87] hover:bg-[#F5F0FB]"
                    }`}
                >
                  {capitalize(filter)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadsSeries} margin={{ top: 8, right: 18, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="dealerLeadsArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#F0EDF5" strokeDasharray="5 8" />
                <XAxis dataKey="label" tick={{ fill: "#6B7280", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#6B7280", fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "rgba(16,185,129,0.04)" }}
                  content={(tooltipProps: any) => (
                    <SeriesTooltip {...tooltipProps} tone="green" />
                  )}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#10B981"
                  strokeWidth={3}
                  fill="url(#dealerLeadsArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function safeNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function normalizeStatus(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

function getItemDate(item: any) {
  const raw = item?.createdAt || item?.created_at || item?.created;
  if (!raw) return null;

  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function countRecentItems(items: any[], days: number) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  return (items || []).filter((item) => {
    const date = getItemDate(item);
    return date ? date >= cutoff : false;
  }).length;
}

function buildSeriesFromItems(items: any[], filter: FilterType): SeriesPoint[] {
  const buckets = timeBuckets(filter);
  const counts = buckets.map((bucket) => ({
    label: bucket.label,
    start: bucket.start,
    end: bucket.end,
    count: 0,
  }));

  (items || []).forEach((item: any) => {
    const date = getItemDate(item);
    if (!date) return;

    for (const bucket of counts) {
      if (date >= bucket.start && date < bucket.end) {
        bucket.count += 1;
        break;
      }
    }
  });

  return counts.map((bucket) => ({ label: bucket.label, count: bucket.count }));
}

function timeBuckets(filter: FilterType) {
  const now = new Date();
  const buckets: { label: string; start: Date; end: Date }[] = [];

  if (filter === "daily") {
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      buckets.push({
        label: start.toLocaleDateString(undefined, { weekday: "short" }),
        start,
        end,
      });
    }
  } else if (filter === "weekly") {
    for (let i = 11; i >= 0; i--) {
      const start = startOfWeek(addDays(now, -7 * i));
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      buckets.push({
        label: `${start.toLocaleDateString(undefined, { month: "short" })} ${start.getDate()}`,
        start,
        end,
      });
    }
  } else if (filter === "monthly") {
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      buckets.push({
        label: start.toLocaleDateString(undefined, { month: "short" }),
        start,
        end,
      });
    }
  } else if (filter === "yearly") {
    for (let i = 4; i >= 0; i--) {
      const year = now.getFullYear() - i;
      const start = new Date(year, 0, 1);
      const end = new Date(year + 1, 0, 1);
      buckets.push({ label: String(year), start, end });
    }
  }

  return buckets;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = (day + 6) % 7;
  copy.setDate(copy.getDate() - diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default DealerDashboard;