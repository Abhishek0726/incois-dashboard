import React from "react";
import MapPanel from "../components/map/MapPanel";
import { useFilters } from "../hooks/useAPI";

export default function MapExplorer({ records }) {
  const { filtered } = useFilters(records);
  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[15px] font-bold text-white">Map Explorer</div>
        <div className="text-[11.5px] text-slate-400 mt-0.5">Full-screen interactive fisheries map · {filtered.length} records</div>
      </div>
      <div className="flex-1">
        <MapPanel records={filtered} />
      </div>
    </div>
  );
}
