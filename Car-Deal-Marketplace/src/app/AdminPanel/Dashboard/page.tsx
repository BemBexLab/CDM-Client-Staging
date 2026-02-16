"use client"

import { useEffect, useState } from "react";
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getAdminLeads, getAdminUsers, getAdminListings } from '../../../lib/api';

const FILTERS = ['yearly', 'monthly', 'weekly', 'daily'];

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState({ totalListings: 0, totalUsers: 0, leads: 0, revenue: 0 });

  const [buyerFilter, setBuyerFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('daily');
  const [leadsFilter, setLeadsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('daily');

  const [buyersSeries, setBuyersSeries] = useState<any[]>([]);
  const [leadsSeries, setLeadsSeries] = useState<any[]>([]);
  const [listingsFilter, setListingsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('monthly');
  const [listingsSeries, setListingsSeries] = useState<any[]>([]);
  const [sellersPie, setSellersPie] = useState<any[]>([]);

  // Fetch admin data and build series
  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [leads, users, listings] = await Promise.all([
          getAdminLeads().catch(() => []),
          getAdminUsers().catch(() => []),
          getAdminListings().catch(() => []),
        ]);

        if (!mounted) return;

        // Count buyers and sellers only (exclude admins) for totalUsers
        const allUsers = Array.isArray(users) ? users : [];
        let buyersCount = 0;
        let sellersCount = 0;
        allUsers.forEach((u: any) => {
          const r = (u.role || '').toUpperCase();
          if (r === 'BUYER') buyersCount += 1;
          else if (r === 'SELLER') sellersCount += 1;
        });

        // Basic summary stats (totalUsers = buyers + sellers)
        setStats({
          totalListings: Array.isArray(listings) ? listings.length : 0,
          totalUsers: buyersCount + sellersCount,
          leads: Array.isArray(leads) ? leads.length : 0,
          revenue: 0,
        });

        // Build initial series for current filters
        setBuyersSeries(buildSeriesFromUsers(users, buyerFilter));
        setLeadsSeries(buildSeriesFromItems(leads, leadsFilter));
        setListingsSeries(buildSeriesFromItems(listings, listingsFilter));
        setSellersPie(buildSellersPie(users));
      } catch (err: any) {
        console.error(err);
        setError(err?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => { mounted = false };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild series when filters change
  useEffect(() => {
    async function rebuild() {
      try {
        const [users, leads, listings] = await Promise.all([
          getAdminUsers().catch(() => []),
          getAdminLeads().catch(() => []),
          getAdminListings().catch(() => []),
        ]);
        // Update buyer/seller counts for the summary stats
        const allUsers = Array.isArray(users) ? users : [];
        let buyersCount = 0;
        let sellersCount = 0;
        allUsers.forEach((u: any) => {
          const r = (u.role || '').toUpperCase();
          if (r === 'BUYER') buyersCount += 1;
          else if (r === 'SELLER') sellersCount += 1;
        });
        setStats(prev => ({ ...prev, totalUsers: buyersCount + sellersCount }));

        setBuyersSeries(buildSeriesFromUsers(users, buyerFilter));
        setLeadsSeries(buildSeriesFromItems(leads, leadsFilter));
        setListingsSeries(buildSeriesFromItems(listings, listingsFilter));
        setSellersPie(buildSellersPie(users));
      } catch (err) {
        console.error(err);
      }
    }
    rebuild();
  }, [buyerFilter, leadsFilter, listingsFilter]);

  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-black">Admin Dashboard</h2>
        {/* <div className="text-sm text-gray-600">{loading ? 'Loading...' : 'Live'}</div> */}
      </div>

      <div className="grid grid-cols-4 gap-6">
        <StatCard title="Total Listings" value={stats.totalListings} subtitle="Listings in system" />
        <StatCard title="Total Users" value={stats.totalUsers} subtitle="Registered users" />
        <StatCard title="Leads" value={stats.leads} subtitle="Total leads" />
        <StatCard title="Active" value={loading ? 'Loading' : 'Live'} subtitle="Status" />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-6">
        {/* Buyers / Registrations */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Buyers Registered</h3>
              <div className="text-2xl font-extrabold text-slate-800">{sumSeries(buyersSeries)}</div>
            </div>
            <div className="flex space-x-2">
              {FILTERS.map(f => (
                <button key={f} onClick={() => setBuyerFilter(f as any)} className={`px-3 py-1 text-xs rounded ${buyerFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
                  {capitalize(f)}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={buyersSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBuyers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBuyers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Leads</h3>
              <div className="text-2xl font-extrabold text-slate-800">{sumSeries(leadsSeries)}</div>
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
              <BarChart data={leadsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Bar dataKey="count" fill="#7800B0" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Additional charts: Sellers pie + Listings bar */}
      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Users by Role</h3>
              <div className="text-2xl font-extrabold text-slate-800">{stats.totalUsers}</div>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sellersPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {sellersPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[16px] font-medium text-black mb-1">Listings</h3>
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
      </div>
    </div>
  );
};

function StatCard({ title, value, subtitle }: { title: string; value: any; subtitle?: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-[16px] font-medium text-black mb-2">{title}</h3>
      <div className="text-3xl font-extrabold text-[#7800B0] mb-2">{value}</div>
      <div className="text-sm text-black">{subtitle}</div>
    </div>
  );
}

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

function sumSeries(series: any[]) {
  if (!Array.isArray(series)) return 0;
  return series.reduce((acc, v) => acc + (v.count || 0), 0);
}

// Build series for leads array (expects createdAt)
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

// Build series for users array but only buyers
function buildSeriesFromUsers(users: any[], filter: string) {
  const buyers = (users || []).filter(u => (u.role || '').toUpperCase() === 'BUYER');
  return buildSeriesFromItems(buyers.map(u => ({ createdAt: u.createdAt || u.created_at || u.created })), filter);
}

// return buckets with label, start, end
function timeBuckets(filter: string) {
  const now = new Date();
  const buckets: { label: string; start: Date; end: Date }[] = [];

  if (filter === 'daily') {
    // Last 7 days
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      buckets.push({ label: start.toLocaleDateString(undefined, { weekday: 'short' }), start, end });
    }
  } else if (filter === 'weekly') {
    // Last 12 weeks
    for (let i = 11; i >= 0; i--) {
      const start = startOfWeek(addDays(now, -7 * i));
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const label = `${start.toLocaleDateString(undefined, { month: 'short' })} ${start.getDate()}`;
      buckets.push({ label, start, end });
    }
  } else if (filter === 'monthly') {
    // Last 12 months
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const label = start.toLocaleDateString(undefined, { month: 'short' });
      buckets.push({ label, start, end });
    }
  } else if (filter === 'yearly') {
    // Last 5 years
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
  const diff = (day + 6) % 7; // make Monday start
  copy.setDate(copy.getDate() - diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

// Pie colors: buyer = blue, seller = red
const PIE_COLORS = ['#3b82f6', '#7800B0'];

function buildSellersPie(users: any[]) {
  let buyers = 0;
  let sellers = 0;
  (users || []).forEach(u => {
    const role = (u.role || '').toUpperCase();
    if (role === 'BUYER') buyers += 1;
    else if (role === 'SELLER') sellers += 1;
  });

  // Ensure both entries exist so colors are consistent
  return [
    { name: 'Buyers', value: buyers },
    { name: 'Sellers', value: sellers },
  ];
}

export default Dashboard;