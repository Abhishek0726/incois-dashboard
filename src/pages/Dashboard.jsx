import React, { useMemo } from "react";
import { motion } from "framer-motion";
import MapPanel from "../components/map/MapPanel";
import RightPanel from "../components/charts/RightPanel";
import AnalyticsCards from "../components/analytics/AnalyticsCards";
import KPICards from "../components/kpi/KPICards";
import { useFilters, computeStats } from "../hooks/useAPI";
import { useDashboardStore } from "../utils/store";

/* ── Filter bar ── */
function FilterBar({ records, filters, setFilter, resetFilters, uniqueSpecies, uniqueZones, uniqueSeasons, uniqueGears }) {
  const Sel = ({ label, id, options }) => (
    <select
      value={filters[id]}
      onChange={(e) => setFilter(id, e.target.value)}
      className="text-[11.5px] rounded-lg px-2.5 py-1.5 outline-none cursor-pointer transition-all"
      style={{
        background: "rgba(12,25,45,0.8)",
        border: `1px solid ${filters[id] !== "all" ? "rgba(59,130,246,0.45)" : "rgba(255,255,255,0.08)"}`,
        color: filters[id] !== "all" ? "#93c5fd" : "#94a3b8",
      }}
    >
      <option value="all">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const activeCount = Object.values(filters).filter(
    (v) => v !== "all" && v !== null
  ).length;

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 flex-shrink-0"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(3,12,28,0.5)" }}
    >
      <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider">Filters:</span>
      <Sel label="All Species" id="species" options={uniqueSpecies} />
      <Sel label="All Zones"   id="zone"    options={uniqueZones}   />
      <Sel label="All Seasons" id="season"  options={uniqueSeasons} />
      <Sel label="All Gear"    id="gear"    options={uniqueGears}   />
      {activeCount > 0 && (
        <button
          onClick={resetFilters}
          className="text-[11px] px-2.5 py-1.5 rounded-lg text-blue-400 hover:text-white transition-all"
          style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}
        >
          Reset ({activeCount})
        </button>
      )}
      <div className="ml-auto text-[11px] text-slate-500">
        <span className="font-semibold text-slate-300">{records.length}</span> records
      </div>
    </div>
  );
}

/* ── Status bar (loading/error) ── */
function StatusBar({ loading, error }) {
  if (!loading && !error) return null;
  return (
    <div
      className="px-4 py-2 text-[12px] font-medium flex-shrink-0"
      style={{
        background: error ? "rgba(244,63,94,0.08)" : "rgba(59,130,246,0.08)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        color: error ? "#fca5a5" : "#93c5fd",
      }}
    >
      {loading && (
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full"
            style={{ animation: "spin 0.8s linear infinite" }}
          />
          Connecting to backend at incois-api.onrender.com… (Render free tier may take ~30s to wake)
        </div>
      )}
      {error && <div>⚠ {error}</div>}
    </div>
  );
}

export default function Dashboard({ records, loading, error }) {
  const { filters, setFilter, filtered, resetFilters, uniqueSpecies, uniqueZones, uniqueSeasons, uniqueGears } =
    useFilters(records);

  const stats = useMemo(() => computeStats(filtered), [filtered]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* KPI Row */}
      <KPICards stats={stats} />

      {/* Filter bar */}
      <FilterBar
        records={filtered}
        filters={filters}
        setFilter={setFilter}
        resetFilters={resetFilters}
        uniqueSpecies={uniqueSpecies}
        uniqueZones={uniqueZones}
        uniqueSeasons={uniqueSeasons}
        uniqueGears={uniqueGears}
      />

      {/* Status */}
      <StatusBar loading={loading} error={error} />

      {/* Main scrollable area */}
      <div className="flex-1 overflow-y-auto">
        {/* Map + Right panel */}
        <div className="flex" style={{ height: 470, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex-1 min-w-0">
            <MapPanel records={filtered} />
          </div>
          <RightPanel computedStats={stats} />
        </div>

        {/* Analytics bottom row */}
        <div className="p-3">
          <AnalyticsCards computedStats={stats} />
        </div>
      </div>
    </div>
  );
}
