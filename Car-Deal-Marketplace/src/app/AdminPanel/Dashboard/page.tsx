// "use client"

// import { useEffect, useState } from "react";
// import {
//   ResponsiveContainer,
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
//   BarChart,
//   Bar,
//   Legend,
//   LineChart,
//   Line,
//   PieChart,
//   Pie,
//   Cell,
// } from 'recharts';
// import { getAdminLeads, getAdminUsers, getAdminListings } from '../../../lib/api';

// const FILTERS = ['yearly', 'monthly', 'weekly', 'daily'];

// const Dashboard = () => {
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [stats, setStats] = useState({ totalListings: 0, totalUsers: 0, leads: 0, revenue: 0 });

//   const [buyerFilter, setBuyerFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('daily');
//   const [leadsFilter, setLeadsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('daily');

//   const [buyersSeries, setBuyersSeries] = useState<any[]>([]);
//   const [leadsSeries, setLeadsSeries] = useState<any[]>([]);
//   const [listingsFilter, setListingsFilter] = useState<'yearly' | 'monthly' | 'weekly' | 'daily'>('monthly');
//   const [listingsSeries, setListingsSeries] = useState<any[]>([]);
//   const [sellersPie, setSellersPie] = useState<any[]>([]);

//   // Fetch admin data and build series
//   useEffect(() => {
//     let mounted = true;
//     async function load() {
//       setLoading(true);
//       setError(null);
//       try {
//         const [leads, users, listings] = await Promise.all([
//           getAdminLeads().catch(() => []),
//           getAdminUsers().catch(() => []),
//           getAdminListings().catch(() => []),
//         ]);

//         if (!mounted) return;

//         // Count buyers and sellers only (exclude admins) for totalUsers
//         const allUsers = Array.isArray(users) ? users : [];
//         let buyersCount = 0;
//         let sellersCount = 0;
//         allUsers.forEach((u: any) => {
//           const r = (u.role || '').toUpperCase();
//           if (r === 'BUYER') buyersCount += 1;
//           else if (r === 'SELLER') sellersCount += 1;
//         });

//         // Basic summary stats (totalUsers = buyers + sellers)
//         setStats({
//           totalListings: Array.isArray(listings) ? listings.length : 0,
//           totalUsers: buyersCount + sellersCount,
//           leads: Array.isArray(leads) ? leads.length : 0,
//           revenue: 0,
//         });

//         // Build initial series for current filters
//         setBuyersSeries(buildSeriesFromUsers(users, buyerFilter));
//         setLeadsSeries(buildSeriesFromItems(leads, leadsFilter));
//         setListingsSeries(buildSeriesFromItems(listings, listingsFilter));
//         setSellersPie(buildSellersPie(users));
//       } catch (err: any) {
//         console.error(err);
//         setError(err?.message || 'Failed to load dashboard data');
//       } finally {
//         setLoading(false);
//       }
//     }

//     load();
//     return () => { mounted = false };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Rebuild series when filters change
//   useEffect(() => {
//     async function rebuild() {
//       try {
//         const [users, leads, listings] = await Promise.all([
//           getAdminUsers().catch(() => []),
//           getAdminLeads().catch(() => []),
//           getAdminListings().catch(() => []),
//         ]);
//         // Update buyer/seller counts for the summary stats
//         const allUsers = Array.isArray(users) ? users : [];
//         let buyersCount = 0;
//         let sellersCount = 0;
//         allUsers.forEach((u: any) => {
//           const r = (u.role || '').toUpperCase();
//           if (r === 'BUYER') buyersCount += 1;
//           else if (r === 'SELLER') sellersCount += 1;
//         });
//         setStats(prev => ({ ...prev, totalUsers: buyersCount + sellersCount }));

//         setBuyersSeries(buildSeriesFromUsers(users, buyerFilter));
//         setLeadsSeries(buildSeriesFromItems(leads, leadsFilter));
//         setListingsSeries(buildSeriesFromItems(listings, listingsFilter));
//         setSellersPie(buildSellersPie(users));
//       } catch (err) {
//         console.error(err);
//       }
//     }
//     rebuild();
//   }, [buyerFilter, leadsFilter, listingsFilter]);

//   if (error) return <div className="p-6 text-red-600">{error}</div>;

//   return (
//     <div className="p-3">
//       <div className="flex items-center justify-between mb-6">
//         <h2 className="text-2xl font-semibold text-black">Admin Dashboard</h2>
//         {/* <div className="text-sm text-gray-600">{loading ? 'Loading...' : 'Live'}</div> */}
//       </div>

//       <div className="grid grid-cols-4 gap-6">
//         <StatCard title="Total Listings" value={stats.totalListings} subtitle="Listings in system" />
//         <StatCard title="Total Users" value={stats.totalUsers} subtitle="Registered users" />
//         <StatCard title="Leads" value={stats.leads} subtitle="Total leads" />
//         <StatCard title="Active" value={loading ? 'Loading' : 'Live'} subtitle="Status" />
//       </div>

//       <div className="grid grid-cols-2 gap-6 mt-6">
//         {/* Buyers / Registrations */}
//         <div className="bg-white p-6 rounded-lg shadow-sm">
//           <div className="flex items-center justify-between mb-4">
//             <div>
//               <h3 className="text-[16px] font-medium text-black mb-1">Buyers Registered</h3>
//               <div className="text-2xl font-extrabold text-slate-800">{sumSeries(buyersSeries)}</div>
//             </div>
//             <div className="flex space-x-2">
//               {FILTERS.map(f => (
//                 <button key={f} onClick={() => setBuyerFilter(f as any)} className={`px-3 py-1 text-xs rounded ${buyerFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
//                   {capitalize(f)}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <AreaChart data={buyersSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
//                 <defs>
//                   <linearGradient id="colorBuyers" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
//                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
//                   </linearGradient>
//                 </defs>
//                 <XAxis dataKey="label" />
//                 <YAxis />
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <Tooltip />
//                 <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBuyers)" />
//               </AreaChart>
//             </ResponsiveContainer>
//           </div>
//         </div>

//         {/* Leads */}
//         <div className="bg-white p-6 rounded-lg shadow-sm">
//           <div className="flex items-center justify-between mb-4">
//             <div>
//               <h3 className="text-[16px] font-medium text-black mb-1">Leads</h3>
//               <div className="text-2xl font-extrabold text-slate-800">{sumSeries(leadsSeries)}</div>
//             </div>
//             <div className="flex space-x-2">
//               {FILTERS.map(f => (
//                 <button key={f} onClick={() => setLeadsFilter(f as any)} className={`px-3 py-1 text-xs rounded ${leadsFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
//                   {capitalize(f)}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={leadsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
//                 <XAxis dataKey="label" />
//                 <YAxis />
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <Tooltip />
//                 <Bar dataKey="count" fill="#7800B0" />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       </div>

//       {/* Additional charts: Sellers pie + Listings bar */}
//       <div className="grid grid-cols-2 gap-6 mt-6">
//         <div className="bg-white p-6 rounded-lg shadow-sm">
//           <div className="flex items-center justify-between mb-4">
//             <div>
//               <h3 className="text-[16px] font-medium text-black mb-1">Users by Role</h3>
//               <div className="text-2xl font-extrabold text-slate-800">{stats.totalUsers}</div>
//             </div>
//           </div>

//           <div className="h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <PieChart>
//                 <Pie data={sellersPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
//                   {sellersPie.map((entry, index) => (
//                     <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
//                   ))}
//                 </Pie>
//                 <Tooltip />
//                 <Legend />
//               </PieChart>
//             </ResponsiveContainer>
//           </div>
//         </div>

//         <div className="bg-white p-6 rounded-lg shadow-sm">
//           <div className="flex items-center justify-between mb-4">
//             <div>
//               <h3 className="text-[16px] font-medium text-black mb-1">Listings</h3>
//               <div className="text-2xl font-extrabold text-slate-800">{stats.totalListings}</div>
//             </div>
//             <div className="flex space-x-2">
//               {FILTERS.map(f => (
//                 <button key={f} onClick={() => setListingsFilter(f as any)} className={`px-3 py-1 text-xs rounded ${listingsFilter === f ? 'bg-[#7800B0] text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>
//                   {capitalize(f)}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={listingsSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
//                 <XAxis dataKey="label" />
//                 <YAxis />
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <Tooltip />
//                 <Bar dataKey="count" fill="#3b82f6" />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// function StatCard({ title, value, subtitle }: { title: string; value: any; subtitle?: string }) {
//   return (
//     <div className="bg-white p-6 rounded-lg shadow-sm">
//       <h3 className="text-[16px] font-medium text-black mb-2">{title}</h3>
//       <div className="text-3xl font-extrabold text-[#7800B0] mb-2">{value}</div>
//       <div className="text-sm text-black">{subtitle}</div>
//     </div>
//   );
// }

// function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

// function sumSeries(series: any[]) {
//   if (!Array.isArray(series)) return 0;
//   return series.reduce((acc, v) => acc + (v.count || 0), 0);
// }

// // Build series for leads array (expects createdAt)
// function buildSeriesFromItems(items: any[], filter: string) {
//   const buckets = timeBuckets(filter);
//   const counts = buckets.map(b => ({ label: b.label, start: b.start, end: b.end, count: 0 }));

//   (items || []).forEach((it: any) => {
//     const d = new Date(it.createdAt || it.created_at || it.created);
//     if (isNaN(d.getTime())) return;
//     for (const c of counts) {
//       if (d >= c.start && d < c.end) { c.count += 1; break; }
//     }
//   });

//   return counts.map(c => ({ label: c.label, count: c.count }));
// }

// // Build series for users array but only buyers
// function buildSeriesFromUsers(users: any[], filter: string) {
//   const buyers = (users || []).filter(u => (u.role || '').toUpperCase() === 'BUYER');
//   return buildSeriesFromItems(buyers.map(u => ({ createdAt: u.createdAt || u.created_at || u.created })), filter);
// }

// // return buckets with label, start, end
// function timeBuckets(filter: string) {
//   const now = new Date();
//   const buckets: { label: string; start: Date; end: Date }[] = [];

//   if (filter === 'daily') {
//     // Last 7 days
//     for (let i = 6; i >= 0; i--) {
//       const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
//       const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, 0);
//       const end = new Date(start);
//       end.setDate(end.getDate() + 1);
//       buckets.push({ label: start.toLocaleDateString(undefined, { weekday: 'short' }), start, end });
//     }
//   } else if (filter === 'weekly') {
//     // Last 12 weeks
//     for (let i = 11; i >= 0; i--) {
//       const start = startOfWeek(addDays(now, -7 * i));
//       const end = new Date(start);
//       end.setDate(end.getDate() + 7);
//       const label = `${start.toLocaleDateString(undefined, { month: 'short' })} ${start.getDate()}`;
//       buckets.push({ label, start, end });
//     }
//   } else if (filter === 'monthly') {
//     // Last 12 months
//     for (let i = 11; i >= 0; i--) {
//       const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
//       const start = new Date(d.getFullYear(), d.getMonth(), 1);
//       const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
//       const label = start.toLocaleDateString(undefined, { month: 'short' });
//       buckets.push({ label, start, end });
//     }
//   } else if (filter === 'yearly') {
//     // Last 5 years
//     for (let i = 4; i >= 0; i--) {
//       const year = now.getFullYear() - i;
//       const start = new Date(year, 0, 1);
//       const end = new Date(year + 1, 0, 1);
//       buckets.push({ label: String(year), start, end });
//     }
//   }

//   return buckets;
// }

// function addDays(d: Date, days: number) { const n = new Date(d); n.setDate(n.getDate() + days); return n; }

// function startOfWeek(d: Date) {
//   const copy = new Date(d);
//   const day = copy.getDay();
//   const diff = (day + 6) % 7; // make Monday start
//   copy.setDate(copy.getDate() - diff);
//   copy.setHours(0, 0, 0, 0);
//   return copy;
// }

// // Pie colors: buyer = blue, seller = red
// const PIE_COLORS = ['#3b82f6', '#7800B0'];

// function buildSellersPie(users: any[]) {
//   let buyers = 0;
//   let sellers = 0;
//   (users || []).forEach(u => {
//     const role = (u.role || '').toUpperCase();
//     if (role === 'BUYER') buyers += 1;
//     else if (role === 'SELLER') sellers += 1;
//   });

//   // Ensure both entries exist so colors are consistent
//   return [
//     { name: 'Buyers', value: buyers },
//     { name: 'Sellers', value: sellers },
//   ];
// }

// export default Dashboard;




"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import {
  BsFileTextFill,
  BsPeopleFill,
  BsPersonLinesFill,
} from "react-icons/bs";
import { GiMoneyStack } from "react-icons/gi";
import { getAdminLeads, getAdminUsers, getAdminListings } from "../../../lib/api";

// ─── Stat Cards ──────────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  subtitle: string;
  value: string;
  badge: string;
  icon: React.ReactNode;
  iconBg: string;
  cardBg: string;
}

function StatCard({
  title,
  subtitle,
  value,
  badge,
  icon,
  iconBg,
  cardBg,
}: StatCardProps) {
  return (
    <div className="group relative min-w-0 flex-1 overflow-hidden rounded-[18px] p-4 sm:p-5 lg:p-6">
      <div
        className="absolute inset-0 transition-opacity duration-200 group-hover:opacity-0"
        style={{
          background: `radial-gradient(circle at top right, #ffffff 0%, #ffffff 18%, ${cardBg} 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle at top right, #ffffff 0%, #ffffff 18%, #E4CCEF 100%)",
        }}
      />
      <div className="relative flex min-h-[150px] flex-col">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] text-lg text-white shadow-sm sm:h-13 sm:w-13 sm:text-xl"
            style={{ background: iconBg }}
          >
            {icon}
          </div>
          <div className="pt-0.5">
            <div className="text-lg font-semibold text-[#121826] sm:text-xl">{title}</div>
            <div className="mt-1 text-sm font-medium text-[#8E93A6] sm:text-md">
              {subtitle}
            </div>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <span className="text-[32px] font-semibold leading-none text-black sm:text-[42px]">
            {value}
          </span>
          <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-[#C88AEF] bg-[#F3DDFD] px-2.5 py-1 text-xs font-medium leading-none text-[#8F14D5] sm:text-sm">
            {badge}
            <svg width="10" height="15" viewBox="0 0 8 8" fill="none">
              <path
                d="M4 6V2M4 2L2 4M4 2L6 4"
                stroke="#8F14D5"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Custom Tooltip ──────────────────────────────────────────────────────────

function AreaTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 shadow-md text-[11px] text-gray-700 font-semibold">
        <span>{payload[0].value.toFixed(1)}%</span>
        <span className="text-green-400">●</span>
      </div>
    );
  }
  return null;
}

// ─── Custom Bar Shape with gradient ──────────────────────────────────────────

function GradientBar(props: any) {
  const { x, y, width, height, active } = props;
  const id = `bar-grad-${active ? "active" : "default"}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor={active ? "#a855f7" : "#c4b5fd"}
            stopOpacity={1}
          />
          <stop
            offset="100%"
            stopColor={active ? "#7c3aed" : "#ede9fe"}
            stopOpacity={0.4}
          />
        </linearGradient>
      </defs>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={6}
        fill={`url(#${id})`}
      />
    </g>
  );
}

// ─── Custom Grouped Bar Label ─────────────────────────────────────────────────

function GroupedBarLabel(props: any) {
  const { x, y, width, value } = props;
  return (
    <text
      x={x + width / 2}
      y={y - 5}
      textAnchor="middle"
      fill="#fff"
      fontSize={11}
      fontWeight={600}
    >
      {value}
    </text>
  );
}

// ─── Custom Donut Label ───────────────────────────────────────────────────────

function DonutLabel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        fill="#6b7280"
        fontSize={12}
        fontWeight={500}
      >
        Users by Role
      </text>
    </>
  );
}

// ─── Custom Donut Slice Label ─────────────────────────────────────────────────

const RADIAN = Math.PI / 180;
function renderDonutLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  name,
  value,
}: any) {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x2 = cx + (outerRadius + 22) * Math.cos(-midAngle * RADIAN);
  const y2 = cy + (outerRadius + 22) * Math.sin(-midAngle * RADIAN);
  const side = x2 > cx ? 1 : -1;

  return (
    <g>
      <text
        x={x2 + side * 4}
        y={y2 - 6}
        textAnchor={side === 1 ? "start" : "end"}
        fill="#374151"
        fontSize={11}
        fontWeight={600}
      >
        {name}
      </text>
      <text
        x={x2 + side * 4}
        y={y2 + 8}
        textAnchor={side === 1 ? "start" : "end"}
        fill="#9ca3af"
        fontSize={10}
      >
        {value}%
      </text>
    </g>
  );
}

// ─── Helper Functions ────────────────────────────────────────────────────────

function addDays(d: Date, days: number) {
  const n = new Date(d);
  n.setDate(n.getDate() + days);
  return n;
}

function startOfWeek(d: Date) {
  const copy = new Date(d);
  const day = copy.getDay();
  const diff = (day + 6) % 7;
  copy.setDate(copy.getDate() - diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function timeBuckets(filter: string) {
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
      const label = `${start.toLocaleDateString(undefined, { month: "short" })} ${start.getDate()}`;
      buckets.push({ label, start, end });
    }
  } else if (filter === "monthly") {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const label = start.toLocaleDateString(undefined, { month: "short" });
      buckets.push({ label, start, end });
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

function buildSeriesFromItems(items: any[], filter: string) {
  const buckets = timeBuckets(filter);
  const counts = buckets.map((b) => ({
    label: b.label,
    start: b.start,
    end: b.end,
    count: 0,
  }));

  (items || []).forEach((it: any) => {
    const d = new Date(it.createdAt || it.created_at || it.created);
    if (isNaN(d.getTime())) return;
    for (const c of counts) {
      if (d >= c.start && d < c.end) {
        c.count += 1;
        break;
      }
    }
  });

  return counts.map((c) => ({ label: c.label, count: c.count }));
}

function buildSeriesFromUsers(users: any[], filter: string) {
  const buyers = (users || []).filter(
    (u) => (u.role || "").toUpperCase() === "BUYER"
  );
  return buildSeriesFromItems(
    buyers.map((u) => ({
      createdAt: u.createdAt || u.created_at || u.created,
    })),
    filter
  );
}

function buildDonutData(users: any[]) {
  let buyers = 0;
  let sellers = 0;
  (users || []).forEach((u) => {
    const role = (u.role || "").toUpperCase();
    if (role === "BUYER") buyers += 1;
    else if (role === "SELLER") sellers += 1;
  });

  const total = buyers + sellers || 1;
  const buyersPercent = parseFloat(((buyers / total) * 100).toFixed(1));
  const sellersPercent = parseFloat(((sellers / total) * 100).toFixed(1));

  return [
    { name: "Buyers", value: buyersPercent, color: "#7c3aed" },
    { name: "Sellers", value: sellersPercent, color: "#a855f7" },
  ];
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeBarDay, setActiveBarDay] = useState("Fri");

  const [stats, setStats] = useState({
    totalListings: 0,
    totalUsers: 0,
    leads: 0,
    revenue: 0,
  });

  const [listingsCreatedData, setListingsCreatedData] = useState<any[]>([]);
  const [leadsSubmittedData, setLeadsSubmittedData] = useState<any[]>([]);
  const [groupedBarData, setGroupedBarData] = useState<any[]>([]);
  const [donutData, setDonutData] = useState<any[]>([
    { name: "Buyers", value: 0, color: "#7c3aed" },
    { name: "Sellers", value: 0, color: "#a855f7" },
  ]);

  // Fetch admin data from backend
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

        // Count users by role
        const allUsers = Array.isArray(users) ? users : [];
        let buyersCount = 0;
        let sellersCount = 0;
        allUsers.forEach((u: any) => {
          const r = (u.role || "").toUpperCase();
          if (r === "BUYER") buyersCount += 1;
          else if (r === "SELLER") sellersCount += 1;
        });

        // Set stats
        setStats({
          totalListings: Array.isArray(listings) ? listings.length : 0,
          totalUsers: buyersCount + sellersCount,
          leads: Array.isArray(leads) ? leads.length : 0,
          revenue: 0,
        });

        // Build chart data
        const listingsDaily = buildSeriesFromItems(listings, "daily");
        setListingsCreatedData(listingsDaily);

        const leadsDaily = buildSeriesFromItems(leads, "daily");
        setLeadsSubmittedData(leadsDaily);

        // Build monthly grouped bar data
        const listingsMonthly = buildSeriesFromItems(listings, "monthly");
        const leadsMonthly = buildSeriesFromItems(leads, "monthly");
        const groupedData = listingsMonthly.map((item, idx) => ({
          month: item.label,
          listings: item.count,
          leads: leadsMonthly[idx]?.count || 0,
          cars: Math.floor((item.count + (leadsMonthly[idx]?.count || 0)) * 0.8),
        }));
        setGroupedBarData(groupedData);

        // Build donut data
        const donutChartData = buildDonutData(users);
        setDonutData(donutChartData);
      } catch (err: any) {
        console.error(err);
        setError(err?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  // Format stat card data dynamically
  const statCardsData: StatCardProps[] = [
    {
      title: "Total Listings",
      subtitle: "New listing this month",
      value: stats.totalListings.toLocaleString(),
      badge: "+1.5%",
      icon: <BsFileTextFill size={20} />,
      iconBg: "linear-gradient(135deg, #c084fc 0%, #a855f7 100%)",
      cardBg: "#EFEFEF",
    },
    {
      title: "Total Users",
      subtitle: "Active users this month",
      value: stats.totalUsers.toLocaleString(),
      badge: "+1.5%",
      icon: <BsPeopleFill size={20} />,
      iconBg: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)",
      cardBg: "#EFEFEF",
    },
    {
      title: "Leads",
      subtitle: "Active users this month",
      value: stats.leads.toLocaleString(),
      badge: "+1.5%",
      icon: <BsPersonLinesFill size={20} />,
      iconBg: "linear-gradient(135deg, #c084fc 0%, #9333ea 100%)",
      cardBg: "#EFEFEF",
    },
    {
      title: "Revenue",
      subtitle: "Revenue of this month",
      value: "$5000",
      badge: "+1.5%",
      icon: <GiMoneyStack size={22} />,
      iconBg: "linear-gradient(135deg, #a855f7 0%, #6d28d9 100%)",
      cardBg: "#EFEFEF",
    },
  ];

  const listingsTotal = listingsCreatedData.reduce((acc, item) => acc + item.count, 0);
  const leadsTotal = leadsSubmittedData.reduce((acc, item) => acc + item.count, 0);

  return (
    <div
      className="min-h-screen w-full bg-white p-0"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Stat Cards Row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statCardsData.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Area Chart */}
        <div className="flex-1 rounded-2xl flex flex-col bg-[radial-gradient(circle_at_top_right,_#ffffff_30%,_#f4f4f8_45%)]">
          <div className="p-4 sm:p-5">
            <div className="mb-1 text-sm font-medium text-gray-400 sm:text-md">
              Listings Created
            </div>
            <div className="mb-4 text-3xl font-bold leading-none tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {listingsTotal.toLocaleString()}
            </div>
          </div>
          <div className="min-h-[220px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={listingsCreatedData}
                margin={{ top: 5, right: -5, left: -5, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.25} />
                    <stop
                      offset="100%"
                      stopColor="#a855f7"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <XAxis hide />
                <YAxis hide />
                <Tooltip content={<AreaTooltip />} cursor={false} />
                <Area
                  type="monotoneX"
                  dataKey="count"
                  stroke="#a855f7"
                  strokeWidth={2.5}
                  fill="url(#areaGrad)"
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: "white",
                    stroke: "#a855f7",
                    strokeWidth: 2.5,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="flex-1 rounded-2xl flex flex-col bg-[radial-gradient(circle_at_top_right,_#ffffff_30%,_#f4f4f8_45%)]">
          <div className="p-4 sm:p-5">
            <div className="mb-1 text-sm font-medium text-gray-400 sm:text-md">
              Leads Submitted
            </div>
            <div className="mb-4 text-3xl font-bold leading-none text-gray-900 sm:text-4xl lg:text-5xl">
              {leadsTotal.toLocaleString()}
            </div>
          </div>
          <div className="min-h-[220px] flex-1 pb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leadsSubmittedData}
                margin={{ top: 5, right: 5, left: -5, bottom: 0 }}
                barCategoryGap="14%"
                onMouseMove={(state) => {
                  if (state?.activeLabel) {
                    setActiveBarDay(String(state.activeLabel));
                  }
                }}
                onMouseLeave={() => setActiveBarDay(leadsSubmittedData[leadsSubmittedData.length - 1]?.label || "Fri")}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#f0f0f0"
                  strokeDasharray="0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={(props) => {
                    const { x, y, payload } = props;
                    const isActive = payload.value === activeBarDay;
                    return (
                      <text
                        x={x}
                        y={y + 12}
                        textAnchor="middle"
                        fill={isActive ? "#111" : "#9ca3af"}
                        fontSize={15}
                        fontWeight={isActive ? 600 : 400}
                      >
                        {payload.value}
                      </text>
                    );
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 15 }}
                  ticks={[0, 3, 6, 9, 12, 15, 18]}
                  tickFormatter={(v) => String(v).padStart(2, "0")}
                />
                <Tooltip
                  cursor={{ fill: "transparent" }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <div className="bg-white border border-gray-200 rounded-lg px-2.5 py-1 shadow text-md font-semibold text-gray-700">
                        {payload[0].value}
                      </div>
                    ) : null
                  }
                />
                <Bar
                  dataKey="count"
                  shape={(props) => (
                    <GradientBar
                      {...props}
                      active={props.payload?.label === activeBarDay}
                    />
                  )}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={78}
                >
                  {leadsSubmittedData.map((entry) => (
                    <Cell key={entry.label} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Two Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Grouped Bar Chart — Listings */}
        <div
          className="flex flex-col rounded-2xl xl:col-span-2"
          style={{
            background:
              "radial-gradient(circle at top right, #ffffff 30%, #f4f4f8 100%)",
          }}
        >
          <div className="p-4 pb-2 sm:p-5">
            <div className="text-sm text-gray-400 font-medium mb-0.5">
              Listings
            </div>
            <div className="text-3xl font-bold leading-none text-gray-900 sm:text-4xl lg:text-5xl">
              {stats.totalListings}
            </div>
          </div>

          <div className="min-h-[280px] flex-1 px-2 pb-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={groupedBarData.length > 0 ? groupedBarData : [{ month: "N/A", listings: 0, leads: 0, cars: 0 }]}
                margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
                barCategoryGap="20%"
                barGap={3}
              >
                <defs>
                  <linearGradient
                    id="gradListings"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity={1} />
                    <stop offset="100%" stopColor="#ddd6fe" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="gradLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="gradCars" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b2260" stopOpacity={1} />
                    <stop offset="100%" stopColor="#1e1035" stopOpacity={0.85} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical={false}
                  stroke="#ececec"
                  strokeDasharray="0"
                />

                {/* Rotated Y-axis label */}
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 11 }}
                  label={{
                    value: "Units of measure",
                    angle: -90,
                    position: "insideLeft",
                    offset: 12,
                    style: {
                      fill: "#9ca3af",
                      fontSize: 11,
                      fontWeight: 500,
                    },
                  }}
                  width={70}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6b7280", fontSize: 13, fontWeight: 500 }}
                />

                <Tooltip
                  cursor={{ fill: "rgba(168,85,247,0.06)" }}
                  content={({ active, payload, label }) =>
                    active && payload?.length ? (
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-lg text-xs space-y-1">
                        <div className="font-semibold text-gray-700 mb-1">
                          {label}
                        </div>
                        {payload.map((p: any) => (
                          <div
                            key={p.name}
                            className="flex items-center gap-2"
                          >
                            <span
                              className="inline-block w-2 h-2 rounded-full"
                              style={{ background: p.fill }}
                            />
                            <span className="text-gray-500 capitalize">
                              {p.name}
                            </span>
                            <span className="font-semibold text-gray-800 ml-auto">
                              {p.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null
                  }
                />

                <Bar
                  dataKey="listings"
                  name="Listings Added"
                  fill="url(#gradListings)"
                  radius={[5, 5, 0, 0]}
                  label={<GroupedBarLabel />}
                />
                <Bar
                  dataKey="leads"
                  name="Leads Generated"
                  fill="url(#gradLeads)"
                  radius={[5, 5, 0, 0]}
                  label={<GroupedBarLabel />}
                />
                <Bar
                  dataKey="cars"
                  name="Cars Sold"
                  fill="url(#gradCars)"
                  radius={[5, 5, 0, 0]}
                  label={<GroupedBarLabel />}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 pb-4 pt-1 sm:gap-6">
            {[
              { label: "Listings Added", color: "#c4b5fd" },
              { label: "Leads Generated", color: "#a855f7" },
              { label: "Cars Sold", color: "#3b2260" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-3 rounded-sm"
                  style={{ background: item.color }}
                />
                <span className="text-xs text-gray-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Chart — Users by Role */}
        <div
          className="flex-1 rounded-2xl flex flex-col p-4 sm:p-5"
          style={{
            background:
              "radial-gradient(circle at top right, #ffffff 30%, #f4f4f8 100%)",
          }}
        >
          <div className="mb-2">
            <div className="text-sm text-gray-400 font-medium mb-0.5">
              Users by Role
            </div>
            <div className="text-3xl font-bold leading-none text-gray-900 sm:text-4xl lg:text-5xl">
              {stats.totalUsers} Users
            </div>
          </div>

          <div
            className="flex flex-1 flex-col items-center gap-5 min-[480px]:flex-row min-[480px]:items-center"
            style={{ minHeight: 260 }}
          >
            {/* Donut */}
            <div className="mx-auto h-[220px] w-full max-w-[220px] min-[480px]:mx-0 min-[480px]:h-[240px] min-[480px]:max-w-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  {/* Center label via foreign object workaround using recharts label */}
                  <text
                    x="50%"
                    y="48%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#374151"
                    fontSize={12}
                    fontWeight={600}
                  >
                    Users by Role
                  </text>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Right-side legend with percentages */}
            <div className="flex w-full flex-col gap-3 min-[480px]:flex-1">
              {donutData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2.5">
                  <span
                    className="inline-block w-3 h-3 rounded-full shrink-0"
                    style={{ background: entry.color }}
                  />
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-semibold text-gray-700">
                      {entry.name}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {entry.value}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}