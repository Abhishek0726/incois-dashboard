import React, { useRef, useEffect } from "react";
import { TOP_ZONES, SST_ZONES, CHL_ZONES } from "../../data/mockData";
import { CHART_COLORS, topN } from "../../utils/helpers";

/* ─────────────────────────────────────────────────────────────
   SST Card – canvas-rendered heatmap with India silhouette
───────────────────────────────────────────────────────────── */
function SSTCard({ computedStats }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // Ocean background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0,   "#1e3a8a");
    bg.addColorStop(0.2, "#0284c7");
    bg.addColorStop(0.4, "#06b6d4");
    bg.addColorStop(0.6, "#10b981");
    bg.addColorStop(0.8, "#f59e0b");
    bg.addColorStop(1,   "#ef4444");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // India silhouette (simplified polygon)
    ctx.fillStyle = "rgba(15, 35, 70, 0.65)";
    ctx.beginPath();
    ctx.moveTo(W * 0.35, H * 0.05);
    ctx.lineTo(W * 0.42, H * 0.04);
    ctx.lineTo(W * 0.52, H * 0.06);
    ctx.lineTo(W * 0.62, H * 0.09);
    ctx.lineTo(W * 0.70, H * 0.14);
    ctx.lineTo(W * 0.74, H * 0.22);
    ctx.lineTo(W * 0.72, H * 0.32);
    ctx.lineTo(W * 0.75, H * 0.44);
    ctx.lineTo(W * 0.72, H * 0.58);
    ctx.lineTo(W * 0.65, H * 0.72);
    ctx.lineTo(W * 0.55, H * 0.84);
    ctx.lineTo(W * 0.50, H * 0.94);
    ctx.lineTo(W * 0.47, H * 0.98);
    ctx.lineTo(W * 0.44, H * 0.92);
    ctx.lineTo(W * 0.38, H * 0.82);
    ctx.lineTo(W * 0.30, H * 0.68);
    ctx.lineTo(W * 0.26, H * 0.52);
    ctx.lineTo(W * 0.28, H * 0.36);
    ctx.lineTo(W * 0.30, H * 0.22);
    ctx.lineTo(W * 0.32, H * 0.12);
    ctx.closePath();
    ctx.fill();

    // Hot spot radial gradients for warm zones
    const hotspots = [
      { x: 0.18, y: 0.55, r: 0.18, color: "rgba(234,88,12,0.35)" },
      { x: 0.70, y: 0.60, r: 0.16, color: "rgba(239,68,68,0.28)" },
      { x: 0.45, y: 0.92, r: 0.12, color: "rgba(245,158,11,0.30)" },
    ];
    hotspots.forEach(({ x, y, r, color }) => {
      const grd = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r);
      grd.addColorStop(0, color);
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    });

    // SST zone labels from real or mock data
    const zones = SST_ZONES;
    ctx.font = "bold 8px 'DM Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    zones.slice(0, 3).forEach((z, i) => {
      ctx.fillText(`${z.sst}°C`, W - 6, 14 + i * 14);
    });
  }, [computedStats]);

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ minHeight: 200 }}>
      <div className="px-3 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[12px] font-semibold text-white">Sea Surface Temperature (°C)</div>
        <div className="text-[10px] text-slate-500 mt-0.5">Indian Ocean · May 2024</div>
      </div>
      <div className="flex-1 relative" style={{ minHeight: 110 }}>
        <canvas
          ref={canvasRef}
          width={260}
          height={130}
          className="w-full h-full"
          style={{ display: "block", objectFit: "cover" }}
        />
      </div>
      {/* Scale bar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5">
        <span className="text-[9.5px] text-slate-400 font-mono">20</span>
        {[22, 24, 26, 28, 30].map((t) => (
          <span key={t} className="text-[9px] text-slate-500 flex-1 text-center font-mono">{t}</span>
        ))}
        <span className="text-[9.5px] text-slate-400 font-mono">32</span>
        <div
          className="flex-1 h-1.5 rounded-full ml-1"
          style={{
            background:
              "linear-gradient(90deg,#1e3a8a,#0284c7,#06b6d4,#10b981,#f59e0b,#ef4444)",
          }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Chlorophyll Card
───────────────────────────────────────────────────────────── */
function ChlCard({ computedStats }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    // Deep ocean background
    ctx.fillStyle = "#040d1e";
    ctx.fillRect(0, 0, W, H);

    // Chlorophyll bloom regions
    const blooms = [
      { x: 0.2,  y: 0.45, r: 0.22, a: 0.55, c1: "#059669", c2: "#065f46" },
      { x: 0.72, y: 0.5,  r: 0.20, a: 0.45, c1: "#0891b2", c2: "#0e4a6e" },
      { x: 0.5,  y: 0.88, r: 0.14, a: 0.50, c1: "#10b981", c2: "#065f46" },
      { x: 0.15, y: 0.2,  r: 0.16, a: 0.40, c1: "#0ea5e9", c2: "#1e3a8a" },
      { x: 0.78, y: 0.22, r: 0.14, a: 0.35, c1: "#22d3ee", c2: "#0e4a6e" },
    ];
    blooms.forEach(({ x, y, r, a, c1, c2 }) => {
      const grd = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r);
      grd.addColorStop(0, c1 + Math.round(a * 255).toString(16).padStart(2,"0"));
      grd.addColorStop(0.6, c2 + "44");
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    });

    // India overlay
    ctx.fillStyle = "rgba(2, 8, 25, 0.70)";
    ctx.beginPath();
    ctx.moveTo(W * 0.35, H * 0.05);
    ctx.lineTo(W * 0.62, H * 0.09);
    ctx.lineTo(W * 0.74, H * 0.22);
    ctx.lineTo(W * 0.75, H * 0.44);
    ctx.lineTo(W * 0.65, H * 0.72);
    ctx.lineTo(W * 0.50, H * 0.94);
    ctx.lineTo(W * 0.47, H * 0.98);
    ctx.lineTo(W * 0.38, H * 0.82);
    ctx.lineTo(W * 0.26, H * 0.52);
    ctx.lineTo(W * 0.28, H * 0.22);
    ctx.closePath();
    ctx.fill();
  }, [computedStats]);

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ minHeight: 200 }}>
      <div className="px-3 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[12px] font-semibold text-white">Chlorophyll Concentration (mg/m³)</div>
        <div className="text-[10px] text-slate-500 mt-0.5">Productivity Index · May 2024</div>
      </div>
      <div className="flex-1 relative" style={{ minHeight: 110 }}>
        <canvas
          ref={canvasRef}
          width={260}
          height={130}
          className="w-full h-full"
          style={{ display: "block", objectFit: "cover" }}
        />
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1.5">
        {["0.01", "0.1", "1", "10", "30"].map((t, i, arr) => (
          <span key={t} className={`text-[9px] text-slate-400 font-mono ${i === 0 || i === arr.length - 1 ? "" : "flex-1 text-center"}`}>{t}</span>
        ))}
        <div
          className="flex-1 h-1.5 rounded-full"
          style={{
            background:
              "linear-gradient(90deg,#0c1a3e,#1d4ed8,#0891b2,#059669,#84cc16,#fde047)",
          }}
        />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Vessel Density – hex grid canvas
───────────────────────────────────────────────────────────── */
function VesselDensityCard({ computedStats }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = "#040d1e";
    ctx.fillRect(0, 0, W, H);

    // Zone density from real data
    const zoneC = computedStats?.zoneC || {};
    const values = Object.values(zoneC);
    const maxVal = values.length ? Math.max(...values) : 100;

    // Hexagonal grid
    const hexR = 18;
    const hexW = hexR * 2;
    const hexH = Math.sqrt(3) * hexR;

    // Predefined intensity map matching the image zones
    const hexData = [
      // Col, Row, intensity 0–1
      [2, 1, 0.2], [3, 1, 0.3], [4, 1, 0.2],
      [1, 2, 0.3], [2, 2, 0.5], [3, 2, 0.7], [4, 2, 0.4], [5, 2, 0.3],
      [1, 3, 0.4], [2, 3, 0.6], [3, 3, 1.0], [4, 3, 0.8], [5, 3, 0.5],
      [2, 4, 0.5], [3, 4, 0.9], [4, 4, 0.7], [5, 4, 0.4],
      [2, 5, 0.3], [3, 5, 0.6], [4, 5, 0.5],
      [3, 6, 0.3], [4, 6, 0.3],
    ];

    const offsetX = (W - 7 * hexW * 0.75) / 2;
    const offsetY = 8;

    hexData.forEach(([col, row, intensity]) => {
      const x = offsetX + col * hexW * 0.75;
      const y = offsetY + row * hexH + (col % 2 === 0 ? hexH / 2 : 0);

      // Color interpolation: purple → amber → orange
      let r, g, b;
      if (intensity < 0.5) {
        const t = intensity * 2;
        r = Math.round(168 + (245 - 168) * t);
        g = Math.round(85  + (158 - 85)  * t);
        b = Math.round(247 + (11  - 247) * t);
      } else {
        const t = (intensity - 0.5) * 2;
        r = Math.round(245 + (234 - 245) * t);
        g = Math.round(158 + (88  - 158) * t);
        b = Math.round(11  + (12  - 11)  * t);
      }

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = x + hexR * 0.92 * Math.cos(angle);
        const py = y + hexR * 0.92 * Math.sin(angle);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${r},${g},${b},${0.3 + intensity * 0.65})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r},${g},${b},0.15)`;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });
  }, [computedStats]);

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ minHeight: 200 }}>
      <div className="px-3 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[12px] font-semibold text-white">Vessel Density</div>
        <div className="text-[10px] text-slate-500 mt-0.5">Vessels per sq.km</div>
      </div>
      <div className="flex-1 relative" style={{ minHeight: 110, background: "#040d1e" }}>
        <canvas
          ref={canvasRef}
          width={260}
          height={130}
          className="w-full h-full"
          style={{ display: "block" }}
        />
      </div>
      <div className="flex items-center gap-2 px-3 py-1.5">
        <span className="text-[9.5px] text-slate-400">Low</span>
        <div
          className="flex-1 h-1.5 rounded-full"
          style={{
            background: "linear-gradient(90deg,#4c1d95,#7c3aed,#a855f7,#f59e0b,#ea580c)",
          }}
        />
        <span className="text-[9.5px] text-slate-400">High</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Top Fishing Zones table
───────────────────────────────────────────────────────────── */
function TopZonesCard({ computedStats }) {
  // Merge real data with mock
  let rows = TOP_ZONES;
  if (computedStats?.zoneW && Object.keys(computedStats.zoneW).length > 0) {
    const zW = computedStats.zoneW;
    const zC = computedStats.zoneC || {};
    rows = Object.entries(zW)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([zone, catch_]) => ({
        zone,
        catch: Math.round(catch_),
        vessels: zC[zone] || 0,
      }));
  }

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ minHeight: 200 }}>
      <div className="px-3 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="text-[12px] font-semibold text-white">Top Fishing Zones</div>
        <div className="text-[10px] text-slate-500 mt-0.5">By catch weight · May 2024</div>
      </div>
      <div className="flex-1 overflow-hidden">
        <table className="w-full text-[11.5px]" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <th className="text-left px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                Zone Name
              </th>
              <th className="text-right px-2 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                Catch (MT)
              </th>
              <th className="text-right px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                Vessels
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="transition-colors cursor-pointer"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(59,130,246,0.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <td className="px-3 py-2 text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: CHART_COLORS[i] }}
                    />
                    <span className="truncate" style={{ maxWidth: 110 }}>{row.zone}</span>
                  </div>
                </td>
                <td className="px-2 py-2 text-right font-semibold text-white font-mono text-[11px]">
                  {row.catch.toLocaleString("en-IN")}
                </td>
                <td className="px-3 py-2 text-right text-slate-400 font-mono text-[11px]">
                  {row.vessels}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Recent Alerts card
───────────────────────────────────────────────────────────── */
const MOCK_ALERTS = [
  { id: 1, title: "High Wave Alert",       location: "Andaman Sea Region",  time: "2 hrs ago",  color: "#f43f5e", bg: "rgba(244,63,94,0.12)"  },
  { id: 2, title: "Unusual SST Variation", location: "North East Coast",    time: "5 hrs ago",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  { id: 3, title: "Vessel Outside Zone",   location: "Vessel IND-KL-09",    time: "1 day ago",  color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  { id: 4, title: "Low Chlorophyll Area",  location: "West Coast Region",   time: "1 day ago",  color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
];

function RecentAlertsCard({ computedStats }) {
  // Generate dynamic alerts from real data
  let alerts = [...MOCK_ALERTS];
  if (computedStats?.parsed?.length) {
    const highCatch = computedStats.parsed.filter((p) => p.weight > 200).length;
    const deep      = computedStats.parsed.filter((p) => p.depth > 250).length;
    if (highCatch > 0) {
      alerts = [
        { id: 0, title: `${highCatch} High Catch Events`, location: "Weight > 200 kg detected", time: "Live", color: "#f43f5e", bg: "rgba(244,63,94,0.12)" },
        ...alerts.slice(0, 3),
      ];
    }
  }

  return (
    <div className="glass-card overflow-hidden flex flex-col" style={{ minHeight: 200 }}>
      <div
        className="flex items-center justify-between px-3 py-2.5 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <span className="text-[12px] font-semibold text-white">Recent Alerts</span>
        <button className="text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors">
          View All
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {alerts.map((a) => (
          <div
            key={a.id}
            className="flex gap-2.5 px-3 py-2.5 cursor-pointer transition-colors"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.03)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-[13px] mt-0.5"
              style={{ background: a.bg, color: a.color }}
            >
              ⚠
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-semibold text-white leading-tight">{a.title}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{a.location}</div>
            </div>
            <span className="text-[10px] text-slate-500 flex-shrink-0 mt-0.5">{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Combined bottom analytics row
───────────────────────────────────────────────────────────── */
export default function AnalyticsCards({ computedStats }) {
  return (
    <div className="grid gap-3 flex-shrink-0" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr" }}>
      <SSTCard        computedStats={computedStats} />
      <ChlCard        computedStats={computedStats} />
      <VesselDensityCard computedStats={computedStats} />
      <TopZonesCard   computedStats={computedStats} />
      <RecentAlertsCard computedStats={computedStats} />
    </div>
  );
}
