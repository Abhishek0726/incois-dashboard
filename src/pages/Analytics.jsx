import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { computeStats, useFilters } from "../hooks/useAPI";
import { CHART_COLORS, topN, fmtMonth, fmtKg } from "../utils/helpers";

const CustomTT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-[12px]" style={{ background: "rgba(8,20,45,0.97)", border: "1px solid rgba(59,130,246,0.3)", color: "#e2e8f0" }}>
      {label && <div className="font-semibold mb-1 text-slate-300">{label}</div>}
      {payload.map((p, i) => (
        <div key={i}><span style={{ color: p.color || p.fill }}>{p.name}:</span> <strong>{typeof p.value === "number" ? p.value.toLocaleString("en-IN") : p.value}</strong></div>
      ))}
    </div>
  );
};

function ChartCard({ title, subtitle, children, span = 1 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
      style={{ gridColumn: span > 1 ? `span ${span}` : undefined }}
    >
      <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[13px] font-semibold text-white">{title}</div>
        {subtitle && <div className="text-[11px] text-slate-500 mt-0.5">{subtitle}</div>}
      </div>
      <div className="p-4">{children}</div>
    </motion.div>
  );
}

export default function Analytics({ records }) {
  const { filtered, filters, setFilter, uniqueSpecies, uniqueZones } = useFilters(records);
  const stats = useMemo(() => computeStats(filtered), [filtered]);

  // Monthly trend
  const monthlyData = Object.entries(stats.monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ month: fmtMonth(month), value: Math.round(value) }));

  // Species bar
  const speciesData = topN(stats.spMap, 10).map(([name, value]) => ({
    name: name.length > 18 ? name.slice(0, 16) + "…" : name,
    value: Math.round(value),
  }));

  // Gear bar
  const gearData = topN(stats.gearW, 8).map(([gear, value]) => ({
    gear: gear.length > 14 ? gear.slice(0, 12) + "…" : gear,
    value: Math.round(value),
  }));

  // Zone bars
  const zoneData = topN(stats.zoneW, 6).map(([zone, value]) => ({
    zone: zone.length > 16 ? zone.slice(0, 14) + "…" : zone,
    catch: Math.round(value),
    records: stats.zoneC[zone] || 0,
  }));

  // Depth histogram
  const depthMap = {};
  stats.parsed.forEach((p) => {
    if (!p.depth) return;
    const b = Math.floor(p.depth / 50) * 50;
    const key = `${b}–${b + 49}m`;
    depthMap[key] = (depthMap[key] || 0) + 1;
  });
  const depthData = Object.entries(depthMap)
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .map(([depth, count]) => ({ depth, count }));

  // Season pie
  const seasonMap = {};
  stats.parsed.forEach((p) => { seasonMap[p.season] = (seasonMap[p.season] || 0) + p.weight; });
  const seasonData = Object.entries(seasonMap).map(([name, value], i) => ({
    name, value: Math.round(value), fill: CHART_COLORS[i + 3],
  }));

  const summaryCards = [
    { label: "Total Records",  value: stats.total.toLocaleString("en-IN"),        color: "#3b82f6" },
    { label: "Total Catch",    value: fmtKg(stats.totalCatch),                    color: "#10b981" },
    { label: "Species",        value: stats.speciesCount,                          color: "#a855f7" },
    { label: "Active Zones",   value: stats.zoneCount,                            color: "#f59e0b" },
    { label: "Avg Depth",      value: stats.avgDepth > 0 ? `${Math.round(stats.avgDepth)} m` : "—", color: "#06b6d4" },
  ];

  return (
    <div className="h-full overflow-y-auto p-4">
      {/* Summary row */}
      <div className="grid grid-cols-5 gap-3 mb-4">
        {summaryCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass-card px-4 py-3"
          >
            <div className="text-[10.5px] text-slate-500 uppercase tracking-wide">{s.label}</div>
            <div className="text-[20px] font-bold mt-1 font-mono" style={{ color: s.color }}>{s.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {[["species", "All Species", uniqueSpecies], ["zone", "All Zones", uniqueZones]].map(([key, placeholder, opts]) => (
          <select
            key={key}
            value={filters[key]}
            onChange={(e) => setFilter(key, e.target.value)}
            className="text-[11.5px] rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            style={{ background: "rgba(12,25,45,0.8)", border: "1px solid rgba(255,255,255,0.08)", color: "#94a3b8" }}
          >
            <option value="all">{placeholder}</option>
            {opts.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <div className="ml-auto text-[11px] text-slate-500 self-center">{filtered.length} records matching filters</div>
      </div>

      {/* Charts grid */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
        {/* Monthly trend */}
        <ChartCard title="Monthly Catch Trend (kg)" subtitle="Total weight per month" span={2}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData} margin={{ left: -10, right: 8, top: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v/1000).toFixed(0)+"k" : v} />
              <Tooltip content={<CustomTT />} />
              <Line type="monotone" dataKey="value" name="Catch (kg)" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }} activeDot={{ r: 6, fill: "#60a5fa" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Species bar */}
        <ChartCard title="Catch by Species (kg)" subtitle="Top 10 species by weight">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={speciesData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v/1000).toFixed(0)+"k" : v} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 9 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTT />} />
              <Bar dataKey="value" name="Catch (kg)" radius={[0, 4, 4, 0]}>
                {speciesData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Zone catch */}
        <ChartCard title="Catch by Zone (kg)" subtitle="Top fishing zones">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zoneData} margin={{ left: -10, right: 8, top: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="zone" tick={{ fill: "#475569", fontSize: 8 }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={40} />
              <YAxis tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v/1000).toFixed(0)+"k" : v} />
              <Tooltip content={<CustomTT />} />
              <Bar dataKey="catch" name="Catch (kg)" radius={[4, 4, 0, 0]}>
                {zoneData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Depth distribution */}
        <ChartCard title="Depth Distribution" subtitle="Records by depth bucket">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={depthData} margin={{ left: -10, right: 8, top: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="depth" tick={{ fill: "#475569", fontSize: 8 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTT />} />
              <Bar dataKey="count" name="Records" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Gear effectiveness */}
        <ChartCard title="Catch by Gear Type (kg)" subtitle="Effectiveness by gear">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gearData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v/1000).toFixed(0)+"k" : v} />
              <YAxis type="category" dataKey="gear" tick={{ fill: "#94a3b8", fontSize: 9 }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTT />} />
              <Bar dataKey="value" name="Catch (kg)" radius={[0, 4, 4, 0]}>
                {gearData.map((_, i) => <Cell key={i} fill={CHART_COLORS[(i + 4) % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Season pie */}
        <ChartCard title="Catch by Season" subtitle="Seasonal distribution">
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={seasonData} cx="50%" cy="50%" outerRadius={65} dataKey="value" paddingAngle={3}>
                  {seasonData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip content={<CustomTT />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              {seasonData.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-[12px]">
                  <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: s.fill }} />
                  <span className="text-slate-400">{s.name}</span>
                  <span className="font-semibold text-white ml-auto font-mono text-[11px]">{s.value.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
