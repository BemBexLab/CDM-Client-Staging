"use client";

import { useEffect, useState, useMemo } from "react";
import { getDealerDashboardData } from "@/lib/api";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

const FILTERS = ['yearly', 'monthly', 'weekly', 'daily'];

const DealerDashboard = () => {
  const [dashboardData, setDashboardData] = useState<{ listings: any[]; leads: any[] }>({
    listings: [],
    leads: [],
  });
  const [loading, setLoading] = useState(true);
  const [listingsFilter, setListingsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('monthly');
  const [leadsFilter, setLeadsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('daily');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        const data = await getDealerDashboardData();
        if (cancelled) return;
        setDashboardData({
          listings: Array.isArray(data?.listings) ? data.listings : [],
          leads: Array.isArray(data?.leads) ? data.leads : [],
        });
      } catch (err: any) {
        if (typeof window !== "undefined" && err?.message?.toLowerCase().includes("unauthorized")) {
          window.location.href = "/Auth/login";
          return;
        }
        console.error("Failed to load dealer dashboard:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const listings = dashboardData.listings;
  const leads = dashboardData.leads;

  // Calculate stats from compact dashboard data
  const stats = useMemo(() => ({
    totalListings: listings.length,
    leads: leads.length,
    revenue: 0
  }), [listings, leads]);

  // Calculate series data when filter or data changes
  const listingsSeries = useMemo(() => {
    return buildSeriesFromItems(listings, listingsFilter);
  }, [listings, listingsFilter]);

  const leadsSeries = useMemo(() => {
    return buildSeriesFromItems(leads, leadsFilter);
  }, [leads, leadsFilter]);

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-black">Dealer Dashboard</h2>
        {/* {loading ? <div className="text-sm text-gray-600">Loading...</div> : <div className="text-sm text-green-600">Live</div>} */}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Your Listings" value={stats.totalListings} subtitle="Listings you created" />
        <StatCard title="Your Leads" value={stats.leads} subtitle="Leads for your listings" />
        <StatCard title="Revenue" value={`$${stats.revenue}`} subtitle="(placeholder)" />
        <StatCard title="Active" value={loading ? 'Loading' : 'Live'} subtitle="Status" />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Your Listings</h3>
              <div className="text-2xl font-extrabold text-slate-800">{stats.totalListings}</div>
            </div>
            <div className="flex space-x-2">
              {FILTERS.map(f => (
                <button key={f} onClick={() => setListingsFilter(f as any)} className={`px-3 py-1 text-xs rounded ${listingsFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
                  {capitalize(f)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={listingsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Your Leads</h3>
              <div className="text-2xl font-extrabold text-slate-800">{stats.leads}</div>
            </div>
            <div className="flex space-x-2">
              {FILTERS.map(f => (
                <button key={f} onClick={() => setLeadsFilter(f as any)} className={`px-3 py-1 text-xs rounded ${leadsFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
                  {capitalize(f)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dealerLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#10b981" fillOpacity={1} fill="url(#dealerLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

function StatCard({ title, value, subtitle }: { title: string; value: any; subtitle?: string }) {
  return (
    <div className="bg-[#F8F8F8] p-6 rounded-lg shadow-sm">
      <h3 className="text-[16px] font-medium text-black mb-2">{title}</h3>
      <div className="text-3xl font-extrabold text-[#7800B0] mb-2">{value}</div>
      <div className="text-sm text-black">{subtitle}</div>
    </div>
  );
}

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

// Build series for items with createdAt
function buildSeriesFromItems(items: any[], filter: string) {
  const buckets = timeBuckets(filter);
  const counts = buckets.map(b => ({ label: b.label, start: b.start, end: b.end, count: 0 }));

  (items || []).forEach((it: any) => {
    const d = new Date(it.createdAt || it.created_at || it.created);
    if (isNaN(d.getTime())) return;
    for (const c of counts) {
      if (d >= c.start && d < c.end) { c.count += 1; break; }
    }
  });

  return counts.map(c => ({ label: c.label, count: c.count }));
}

function timeBuckets(filter: string) {
  const now = new Date();
  const buckets: { label: string; start: Date; end: Date }[] = [];

  if (filter === 'daily') {
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      buckets.push({ label: start.toLocaleDateString(undefined, { weekday: 'short' }), start, end });
    }
  } else if (filter === 'weekly') {
    for (let i = 11; i >= 0; i--) {
      const start = startOfWeek(addDays(now, -7 * i));
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const label = `${start.toLocaleDateString(undefined, { month: 'short' })} ${start.getDate()}`;
      buckets.push({ label, start, end });
    }
  } else if (filter === 'monthly') {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const label = start.toLocaleDateString(undefined, { month: 'short' });
      buckets.push({ label, start, end });
    }
  } else if (filter === 'yearly') {
    for (let i = 4; i >= 0; i--) {
      const year = now.getFullYear() - i;
      const start = new Date(year, 0, 1);
      const end = new Date(year + 1, 0, 1);
      buckets.push({ label: String(year), start, end });
    }
  }

  return buckets;
}

function addDays(d: Date, days: number) { const n = new Date(d); n.setDate(n.getDate() + days); return n; }

function startOfWeek(d: Date) {
  const copy = new Date(d);
  const day = copy.getDay();
  const diff = (day + 6) % 7; // Monday start
  copy.setDate(copy.getDate() - diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default DealerDashboard;
