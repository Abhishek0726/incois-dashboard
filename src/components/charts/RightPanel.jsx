import React, { useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import { SPECIES_DATA, TREND_DATA } from "../../data/mockData";
import { CHART_COLORS, topN, fmtMonth } from "../../utils/helpers";

/* ── Custom Tooltip ── */
const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="px-3 py-2 rounded-lg text-[12px]"
      style={{
        background: "rgba(8,20,45,0.97)",
        border: "1px solid rgba(59,130,246,0.3)",
        color: "#e2e8f0",
      }}
    >
      {payload.map((p, i) => (
        <div key={i}>
          <span style={{ color: p.color }}>{p.name}:</span>{" "}
          <strong>{typeof p.value === "number" ? p.value.toLocaleString("en-IN") : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

/* ── Donut chart ── */
function DonutChart({ speciesData }) {
  const [active, setActive] = useState(null);
  const total = speciesData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex items-center gap-3">
      {/* Chart */}
      <div className="relative flex-shrink-0" style={{ width: 120, height: 120 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={speciesData}
              cx="50%"
              cy="50%"
              innerRadius={38}
              outerRadius={52}
              paddingAngle={2}
              dataKey="value"
              onMouseEnter={(_, i) => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {speciesData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color || CHART_COLORS[i]}
                  opacity={active === null || active === i ? 1 : 0.55}
                  stroke="rgba(0,0,0,0)"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-[14px] font-bold text-white font-mono">
            {(total / 1000).toFixed(0)}K
          </div>
          <div className="text-[9px] text-slate-400">Total MT</div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        {speciesData.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-2 cursor-default"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <div
                className="w-2 h-2 rounded-sm flex-shrink-0"
                style={{ backgroundColor: item.color || CHART_COLORS[i] }}
              />
              <span className="text-[11px] text-slate-400 truncate">{item.name}</span>
            </div>
            <span className="text-[11px] text-slate-200 font-medium flex-shrink-0">
              {item.value.toLocaleString("en-IN")} ({item.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Trend line chart ── */
function TrendChart({ trendData }) {
  const data = trendData.map((d) => ({
    ...d,
    label: typeof d.month === "string" && d.month.length === 7 ? fmtMonth(d.month) : d.month,
    value: Math.round(d.value),
  }));

  return (
    <ResponsiveContainer width="100%" height={130}>
      <LineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="label"
          tick={{ fill: "#475569", fontSize: 9 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#475569", fontSize: 9 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => (v >= 1000 ? (v / 1000).toFixed(0) + "K" : v)}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="value"
          name="Catch (MT)"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: "#3b82f6", r: 4, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: "#60a5fa" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Right panel (combined) ── */
export default function RightPanel({ computedStats }) {
  const [trendPeriod, setTrendPeriod] = useState("Monthly");

  // Use real monthly data if available
  const trendData =
    computedStats?.monthMap && Object.keys(computedStats.monthMap).length > 0
      ? Object.entries(computedStats.monthMap)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([month, value]) => ({ month, value }))
      : TREND_DATA;

  // Use real species if available
  const speciesMap = computedStats?.spMap || {};
  const speciesData =
    Object.keys(speciesMap).length > 0
      ? topN(speciesMap, 5).map(([name, value], i) => ({
          name, value: Math.round(value),
          pct: Math.round((value / Object.values(speciesMap).reduce((a, b) => a + b, 0)) * 100),
          color: CHART_COLORS[i],
        }))
      : SPECIES_DATA;

  return (
    <div
      className="flex flex-col h-full overflow-hidden flex-shrink-0"
      style={{
        width: 300,
        borderLeft: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(5,15,35,0.7)",
      }}
    >
      {/* Donut */}
      <div className="p-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[12.5px] font-semibold text-white mb-3">
          Catch Volume by Species (MT)
        </div>
        <DonutChart speciesData={speciesData} />
      </div>

      {/* Trend */}
      <div className="p-4 flex-1" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[12.5px] font-semibold text-white">Catch Trend (MT)</span>
          <select
            value={trendPeriod}
            onChange={(e) => setTrendPeriod(e.target.value)}
            className="text-[11px] rounded-lg px-2 py-1 outline-none cursor-pointer text-slate-300"
            style={{ background: "rgba(14,35,70,0.8)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {["Monthly", "Quarterly", "Yearly"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <TrendChart trendData={trendData} />
      </div>
    </div>
  );
}
