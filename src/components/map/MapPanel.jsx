import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet.markercluster";
import { ChevronDown, ChevronUp, Maximize2 } from "lucide-react";
import { useDashboardStore } from "../../utils/store";
import { BASEMAPS, ZONE_BOUNDS, LAYERS } from "../../data/mockData";
import { parseRecord } from "../../hooks/useAPI";
import { catchColor, catchRadius, inIndianOcean, fmtKg, fmtDate } from "../../utils/helpers";

// Fix Leaflet default icon — works in CRA and Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const PORT_COORDS = [
  { lat: 22.98, lon: 72.61, name: "Kandla Port" },
  { lat: 18.93, lon: 72.83, name: "Mumbai Port" },
  { lat: 14.80, lon: 74.12, name: "Karwar Port" },
  { lat: 9.96,  lon: 76.27, name: "Kochi Port" },
  { lat: 8.47,  lon: 76.94, name: "Trivandrum Port" },
  { lat: 8.09,  lon: 77.54, name: "Tuticorin Port" },
  { lat: 13.08, lon: 80.29, name: "Chennai Port" },
  { lat: 17.69, lon: 83.22, name: "Visakhapatnam Port" },
  { lat: 20.26, lon: 86.82, name: "Paradip Port" },
  { lat: 22.56, lon: 88.35, name: "Kolkata Port" },
];

function createPortIcon() {
  return L.divIcon({
    html: `<div style="width:10px;height:10px;border-radius:50%;background:#a855f7;border:2px solid rgba(168,85,247,0.5);box-shadow:0 0 8px rgba(168,85,247,0.6)"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    className: "",
  });
}

export default function MapPanel({ records }) {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const tileRef = useRef(null);
  const layerRefs = useRef({});
  const [coords, setCoords] = useState({ lat: 20.0, lng: 78.0 });
  const [is3D, setIs3D] = useState(false);
  const [legendOpen, setLegendOpen] = useState(true);
  const [basemap, setBasemap] = useState("Satellite");

  const { layers, toggleLayer } = useDashboardStore();

  /* ── Init map ── */
  useEffect(() => {
    if (leafletMap.current) return;
    const map = L.map(mapRef.current, {
      center: [15, 78],
      zoom: 5,
      zoomControl: false,
      attributionControl: false,
    });
    leafletMap.current = map;

    // Tile layer
    tileRef.current = L.tileLayer(BASEMAPS[basemap], { maxZoom: 18 }).addTo(map);

    // Zone polygons
    layerRefs.current.zones = L.layerGroup().addTo(map);
    Object.entries(ZONE_BOUNDS).forEach(([name, bounds]) => {
      const rect = L.rectangle(bounds, {
        color: "#10b981", weight: 1.5, fill: true,
        fillColor: "#10b981", fillOpacity: 0.06, dashArray: "5,4",
      });
      rect.bindTooltip(name, { permanent: false, direction: "center", className: "zone-tooltip" });
      layerRefs.current.zones.addLayer(rect);
    });

    // Vessels cluster group
    layerRefs.current.vessels = L.markerClusterGroup({
      chunkedLoading: true, maxClusterRadius: 45,
      iconCreateFunction: (cluster) => {
        const n = cluster.getChildCount();
        return L.divIcon({
          html: `<div style="width:34px;height:34px;border-radius:50%;background:rgba(6,182,212,0.25);border:2px solid rgba(6,182,212,0.5);display:flex;align-items:center;justify-content:center;font-family:'DM Mono',monospace;font-size:11px;font-weight:700;color:#67e8f9">${n}</div>`,
          iconSize: [34, 34], iconAnchor: [17, 17], className: "",
        });
      },
    }).addTo(map);

    // Ports
    layerRefs.current.ports = L.layerGroup().addTo(map);
    PORT_COORDS.forEach((p) => {
      const marker = L.marker([p.lat, p.lon], { icon: createPortIcon() });
      marker.bindPopup(
        `<div style="font-family:'DM Sans',sans-serif;font-size:13px;color:#e2e8f0;padding:4px 2px"><strong style="color:#c084fc">${p.name}</strong><br/><span style="color:#94a3b8;font-size:11px">Major Port Facility</span></div>`,
        { maxWidth: 200 }
      );
      layerRefs.current.ports.addLayer(marker);
    });

    // Mouse move coords
    map.on("mousemove", (e) => {
      setCoords({ lat: e.latlng.lat.toFixed(4), lng: e.latlng.lng.toFixed(4) });
    });

    return () => {
      map.remove();
      leafletMap.current = null;
    };
  }, []); // eslint-disable-line

  /* ── Basemap switcher ── */
  useEffect(() => {
    if (!leafletMap.current || !tileRef.current) return;
    leafletMap.current.removeLayer(tileRef.current);
    tileRef.current = L.tileLayer(BASEMAPS[basemap], { maxZoom: 18 }).addTo(leafletMap.current);
  }, [basemap]);

  /* ── Render markers from records ── */
  useEffect(() => {
    if (!leafletMap.current || !layerRefs.current.vessels) return;
    layerRefs.current.vessels.clearLayers();

    let plotted = 0;
    records.forEach((r) => {
      const p = parseRecord(r);
      if (!p || !Number.isFinite(p.lat) || !Number.isFinite(p.lon)) return;
      if (!inIndianOcean(p.lat, p.lon)) return;

      plotted++;
      const color = catchColor(p.weight);
      const radius = catchRadius(p.weight);

      const marker = L.circleMarker([p.lat, p.lon], {
        radius, color, fillColor: color,
        fillOpacity: 0.8, weight: 1.5,
      });

      marker.bindPopup(
        `<div style="font-family:'DM Sans',sans-serif;min-width:180px;padding:4px 2px">
          <div style="font-size:14px;font-weight:700;color:#60a5fa;margin-bottom:8px">${p.species}</div>
          <table style="width:100%;border-collapse:collapse;font-size:12px">
            ${[
              ["Catch Weight", p.weight > 0 ? p.weight.toFixed(1) + " kg" : "N/A"],
              ["Depth", p.depth > 0 ? p.depth + " m" : "N/A"],
              ["Zone", p.zone],
              ["Gear", p.gear],
              ["Season", p.season],
              ["Date", fmtDate(p.date)],
            ].map(([k, v]) =>
              `<tr><td style="color:#94a3b8;padding:2px 0">${k}</td><td style="font-weight:600;color:#e2e8f0;text-align:right">${v}</td></tr>`
            ).join("")}
          </table>
          <div style="margin-top:8px;font-size:10px;color:#475569;font-family:'DM Mono',monospace">
            ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}
          </div>
        </div>`,
        { maxWidth: 240 }
      );

      layerRefs.current.vessels.addLayer(marker);
    });
    console.log(`[Map] Rendered ${plotted}/${records.length} records`);
  }, [records]);

  /* ── Layer visibility toggle ── */
  useEffect(() => {
    if (!leafletMap.current) return;
    Object.entries(layers).forEach(([id, visible]) => {
      const lg = layerRefs.current[id];
      if (!lg) return;
      if (visible) {
        if (!leafletMap.current.hasLayer(lg)) leafletMap.current.addLayer(lg);
      } else {
        if (leafletMap.current.hasLayer(lg)) leafletMap.current.removeLayer(lg);
      }
    });
  }, [layers]);

  const zoomIn  = () => leafletMap.current?.zoomIn();
  const zoomOut = () => leafletMap.current?.zoomOut();
  const locate  = () => leafletMap.current?.setView([15, 78], 5);

  return (
    <div className="relative w-full h-full" style={{ background: "#020f22" }}>
      {/* Leaflet map */}
      <div ref={mapRef} className="w-full h-full" style={{ zIndex: 1 }} />

      {/* ── Map Controls (left) ── */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10">
        {[
          { label: "+", action: zoomIn, title: "Zoom in" },
          { label: "−", action: zoomOut, title: "Zoom out" },
          { label: "⊕", action: locate, title: "Re-center" },
        ].map(({ label, action, title }) => (
          <button
            key={label}
            onClick={action}
            title={title}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[15px] font-semibold transition-all"
            style={{
              background: "rgba(8,20,45,0.92)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#94a3b8",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#60a5fa";
              e.currentTarget.style.borderColor = "rgba(59,130,246,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#94a3b8";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => setIs3D((p) => !p)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold transition-all"
          style={{
            background: is3D ? "rgba(59,130,246,0.2)" : "rgba(8,20,45,0.92)",
            border: `1px solid ${is3D ? "rgba(59,130,246,0.5)" : "rgba(255,255,255,0.1)"}`,
            color: is3D ? "#60a5fa" : "#94a3b8",
          }}
        >
          3D
        </button>
      </div>

      {/* ── Legend + Basemap panel (top-right) ── */}
      <div
        className="absolute top-3 right-3 z-10 rounded-xl overflow-hidden"
        style={{
          background: "rgba(8,20,45,0.94)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(12px)",
          minWidth: 195,
        }}
      >
        <button
          className="w-full flex items-center justify-between px-3.5 py-2.5"
          onClick={() => setLegendOpen((p) => !p)}
          style={{ borderBottom: legendOpen ? "1px solid rgba(255,255,255,0.06)" : "none" }}
        >
          <span className="text-[13px] font-semibold text-white">Legend</span>
          {legendOpen ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
        </button>

        {legendOpen && (
          <div className="px-3.5 py-2.5">
            {[
              { dot: "#06b6d4", label: "Fishing Vessels" },
              { dot: null, sq: "#10b981", label: "Fishing Zones", dashed: true },
              { dot: "#f97316", label: "High Catch Zones" },
              { dot: "#f59e0b", label: "Medium Catch Zones" },
              { dot: "#a855f7", label: "Ports" },
            ].map(({ dot, sq, label, dashed }) => (
              <div key={label} className="flex items-center gap-2 py-1">
                {dot ? (
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: dot }} />
                ) : (
                  <div
                    className="w-3.5 h-2 rounded-sm flex-shrink-0"
                    style={{
                      background: "rgba(16,185,129,0.12)",
                      border: `1.5px ${dashed ? "dashed" : "solid"} ${sq}`,
                    }}
                  />
                )}
                <span className="text-[12px] text-slate-300">{label}</span>
              </div>
            ))}

            {/* Basemap selector */}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: 8, paddingTop: 8 }}>
              <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 font-semibold">Base Map</div>
              <select
                value={basemap}
                onChange={(e) => setBasemap(e.target.value)}
                className="w-full rounded-lg px-2.5 py-1.5 text-[12px] text-slate-200 cursor-pointer outline-none"
                style={{
                  background: "rgba(14,35,70,0.8)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {Object.keys(BASEMAPS).map((k) => <option key={k}>{k}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* ── Kepler.gl badge ── */}
      <div
        className="absolute left-3 bottom-10 z-10 flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12px]"
        style={{
          background: "rgba(8,20,45,0.88)",
          border: "1px solid rgba(255,255,255,0.08)",
          color: "rgba(255,255,255,0.55)",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" />
        </svg>
        kepler.gl
      </div>

      {/* ── Coordinate display ── */}
      <div
        className="absolute right-3 bottom-3 z-10 px-3 py-1.5 rounded-lg text-[11.5px] font-mono"
        style={{
          background: "rgba(8,20,45,0.9)",
          border: "1px solid rgba(255,255,255,0.08)",
          color: "#94a3b8",
        }}
      >
        Lat: {coords.lat}&nbsp;&nbsp;Lng: {coords.lng}
      </div>
    </div>
  );
}
