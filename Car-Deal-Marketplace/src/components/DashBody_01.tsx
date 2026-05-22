"use client";

import { useState } from "react";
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

// ─── Data ────────────────────────────────────────────────────────────────────

const areaData = [
  { x: 0, v: 10 },
  { x: 1, v: 14 },
  { x: 2, v: 12 },
  { x: 3, v: 18 },
  { x: 4, v: 22 },
  { x: 5, v: 30 },
  { x: 6, v: 96 },
  { x: 7, v: 42 },
  { x: 8, v: 78 },
  { x: 9, v: 84 },
];

const barData = [
  { day: "Wed", v: 11, active: false },
  { day: "Thu", v: 12.5, active: false },
  { day: "Fri", v: 18, active: true },
  { day: "Sat", v: 9, active: false },
  { day: "Sun", v: 14.5, active: false },
  { day: "Mon", v: 10.5, active: false },
  { day: "Tue", v: 9.5, active: false },
];

const groupedBarData = [
  { month: "Jan", listings: 28, leads: 35, cars: 43 },
  { month: "Feb", listings: 24, leads: 32, cars: 40 },
  { month: "Mar", listings: 30, leads: 38, cars: 45 },
  { month: "Apr", listings: 27, leads: 36, cars: 42 },
  { month: "May", listings: 29, leads: 39, cars: 44 },
];

const donutData = [
  { name: "Buyers", value: 48.8, color: "#7c3aed" },
  { name: "Sellers", value: 24.3, color: "#a855f7" },
  { name: "Dealers", value: 14.6, color: "#c084fc" },
  { name: "Agents", value: 12.3, color: "#d8b4fe" },
];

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
    <div className="group relative flex-1 min-w-0 overflow-hidden rounded-[18px] p-6">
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
        <div className="flex items-start gap-4">
          <div
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[11px] text-white text-xl shadow-sm"
            style={{ background: iconBg }}
          >
            {icon}
          </div>
          <div className="pt-0.5">
            <div className="text-xl font-semibold text-[#121826]">{title}</div>
            <div className="mt-1 text-md font-medium text-[#8E93A6]">
              {subtitle}
            </div>
          </div>
        </div>
        <div className="mt-auto flex items-end justify-between gap-4">
          <span className="text-[42px] font-semibold leading-none text-black">
            {value}
          </span>
          <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-[#C88AEF] bg-[#F3DDFD] px-2.5 py-1 text-sm font-medium leading-none text-[#8F14D5]">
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

// ─── Custom Donut Legend ──────────────────────────────────────────────────────

function DonutLegend({ data }: { data: typeof donutData }) {
  return (
    <div className="flex flex-col gap-2 justify-center">
      {data.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
            style={{ background: entry.color }}
          />
          <span className="text-sm text-gray-500">{entry.name}</span>
          <span className="text-sm font-semibold text-gray-700 ml-auto">
            {entry.value}%
          </span>
        </div>
      ))}
    </div>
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

// ─── Main Component ───────────────────────────────────────────────────────────

const stats: StatCardProps[] = [
  {
    title: "Total Listings",
    subtitle: "New listing this month",
    value: "12,452",
    badge: "+1.5%",
    icon: <BsFileTextFill size={20} />,
    iconBg: "linear-gradient(135deg, #c084fc 0%, #a855f7 100%)",
    cardBg: "#EFEFEF",
  },
  {
    title: "Total Users",
    subtitle: "Active users this month",
    value: "10,125",
    badge: "+1.5%",
    icon: <BsPeopleFill size={20} />,
    iconBg: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)",
    cardBg: "#EFEFEF",
  },
  {
    title: "Leads",
    subtitle: "Active users this month",
    value: "1,2452",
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

export default function DashBody_01() {
  const [activeBarDay, setActiveBarDay] = useState("Fri");

  return (
    <div
      className="w-full p-6 bg-white min-h-screen"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Stat Cards Row */}
      <div className="flex gap-4 mb-6">
        {stats.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="flex gap-4 mb-6">
        {/* Area Chart */}
        <div className="flex-1 rounded-2xl flex flex-col bg-[radial-gradient(circle_at_top_right,_#ffffff_30%,_#f4f4f8_45%)]">
          <div className="p-5">
            <div className="text-md text-gray-400 font-medium mb-1">
              Listings Created
            </div>
            <div className="text-5xl font-bold text-gray-900 tracking-tight leading-none mb-4">
              2000+
            </div>
          </div>
          <div className="flex-1" style={{ minHeight: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={areaData}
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
                  dataKey="v"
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
          <div className="p-5">
            <div className="text-md text-gray-400 font-medium mb-1">
              Leads Submitted
            </div>
            <div className="text-5xl font-bold text-gray-900 leading-none mb-4">
              2000+
            </div>
          </div>
          <div className="flex-1 pb-2" style={{ minHeight: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 5, right: 5, left: -5, bottom: 0 }}
                barCategoryGap="14%"
                onMouseMove={(state) => {
                  if (state?.activeLabel) {
                    setActiveBarDay(String(state.activeLabel));
                  }
                }}
                onMouseLeave={() => setActiveBarDay("Fri")}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#f0f0f0"
                  strokeDasharray="0"
                />
                <XAxis
                  dataKey="day"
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
                  dataKey="v"
                  shape={(props) => (
                    <GradientBar
                      {...props}
                      active={props.payload?.day === activeBarDay}
                    />
                  )}
                  radius={[6, 6, 0, 0]}
                  barSize={78}
                >
                  {barData.map((entry) => (
                    <Cell key={entry.day} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Two Charts */}
      <div className="flex gap-4">
        {/* Grouped Bar Chart — Listings */}
        <div
          className="flex-[2] rounded-2xl flex flex-col"
          style={{
            background:
              "radial-gradient(circle at top right, #ffffff 30%, #f4f4f8 100%)",
          }}
        >
          <div className="p-5 pb-2">
            <div className="text-sm text-gray-400 font-medium mb-0.5">
              Listings
            </div>
            <div className="text-5xl font-bold text-gray-900 leading-none">
              34
            </div>
          </div>

          <div className="flex-1 px-2 pb-2" style={{ minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={groupedBarData}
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
          <div className="flex items-center justify-center gap-6 pb-4 pt-1">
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
          className="flex-1 rounded-2xl flex flex-col p-5"
          style={{
            background:
              "radial-gradient(circle at top right, #ffffff 30%, #f4f4f8 100%)",
          }}
        >
          <div className="mb-2">
            <div className="text-sm text-gray-400 font-medium mb-0.5">
              Users by Role
            </div>
            <div className="text-5xl font-bold text-gray-900 leading-none">
              18 Users
            </div>
          </div>

          <div
            className="flex items-center gap-4 flex-1"
            style={{ minHeight: 260 }}
          >
            {/* Donut */}
            <div style={{ flex: "0 0 200px", height: 240 }}>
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
            <div className="flex flex-col gap-3 flex-1">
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