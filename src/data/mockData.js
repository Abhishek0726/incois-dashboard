// ── API Configuration ──────────────────────────────────────────
export const API_BASE = "https://incois-api.onrender.com";

// ── KPI Card Data ──────────────────────────────────────────────
export const KPI_DATA = [
  {
    id: "vessels",
    label: "Active Vessels",
    value: 1248,
    display: "1,248",
    delta: "+12.5%",
    deltaLabel: "vs Apr 2024",
    positive: true,
    icon: "ship",
    color: "#06b6d4",
    glowColor: "rgba(6,182,212,0.15)",
  },
  {
    id: "catch",
    label: "Total Catch (MT)",
    value: 18745,
    display: "18,745",
    delta: "+8.3%",
    deltaLabel: "vs Apr 2024",
    positive: true,
    icon: "fish",
    color: "#3b82f6",
    glowColor: "rgba(59,130,246,0.15)",
  },
  {
    id: "clusters",
    label: "Clusters Detected",
    value: 86,
    display: "86",
    delta: "+15.2%",
    deltaLabel: "vs Apr 2024",
    positive: true,
    icon: "target",
    color: "#10b981",
    glowColor: "rgba(16,185,129,0.15)",
  },
  {
    id: "alerts",
    label: "Alerts",
    value: 23,
    display: "23",
    delta: "-4.1%",
    deltaLabel: "vs Apr 2024",
    positive: false,
    icon: "bell",
    color: "#f43f5e",
    glowColor: "rgba(244,63,94,0.15)",
  },
  {
    id: "sst",
    label: "SST (°C)",
    value: 28.4,
    display: "28.4",
    delta: "+0.8°C",
    deltaLabel: "vs Apr 2024",
    positive: true,
    icon: "thermometer",
    color: "#f59e0b",
    glowColor: "rgba(245,158,11,0.15)",
  },
  {
    id: "chlorophyll",
    label: "Chlorophyll (mg/m³)",
    value: 0.42,
    display: "0.42",
    delta: "+6.7%",
    deltaLabel: "vs Apr 2024",
    positive: true,
    icon: "leaf",
    color: "#10b981",
    glowColor: "rgba(16,185,129,0.15)",
  },
];

// ── Species Donut Data ─────────────────────────────────────────
export const SPECIES_DATA = [
  { name: "Indian Mackerel", value: 5240, pct: 28, color: "#3b82f6" },
  { name: "Oil Sardine",     value: 4180, pct: 22, color: "#06b6d4" },
  { name: "Yellowfin Tuna", value: 3050, pct: 16, color: "#f59e0b" },
  { name: "Skipjack Tuna",  value: 2420, pct: 13, color: "#f43f5e" },
  { name: "Others",         value: 3855, pct: 21, color: "#a855f7" },
];

// ── Monthly Trend Data ─────────────────────────────────────────
export const TREND_DATA = [
  { month: "Dec 2023", value: 8200  },
  { month: "Jan 2024", value: 7100  },
  { month: "Feb 2024", value: 9400  },
  { month: "Mar 2024", value: 11200 },
  { month: "Apr 2024", value: 13800 },
  { month: "May 2024", value: 17400 },
];

// ── Top Fishing Zones ──────────────────────────────────────────
export const TOP_ZONES = [
  { zone: "North West Coast", catch: 4520, vessels: 312 },
  { zone: "Gulf of Mannar",   catch: 3850, vessels: 278 },
  { zone: "North East Coast", catch: 3240, vessels: 245 },
  { zone: "Lakshadweep Sea",  catch: 2890, vessels: 198 },
  { zone: "Andaman Sea",      catch: 2120, vessels: 153 },
];

// ── Recent Alerts ──────────────────────────────────────────────
export const ALERTS = [
  {
    id: 1,
    title: "High Wave Alert",
    location: "Andaman Sea Region",
    time: "2 hrs ago",
    severity: "critical",
    color: "#f43f5e",
    bgColor: "rgba(244,63,94,0.12)",
    icon: "alert-triangle",
  },
  {
    id: 2,
    title: "Unusual SST Variation",
    location: "North East Coast",
    time: "5 hrs ago",
    severity: "warning",
    color: "#f59e0b",
    bgColor: "rgba(245,158,11,0.12)",
    icon: "alert-triangle",
  },
  {
    id: 3,
    title: "Vessel Outside Zone",
    location: "Vessel IND-KL-09",
    time: "1 day ago",
    severity: "caution",
    color: "#fbbf24",
    bgColor: "rgba(251,191,36,0.12)",
    icon: "alert-triangle",
  },
  {
    id: 4,
    title: "Low Chlorophyll Area",
    location: "West Coast Region",
    time: "1 day ago",
    severity: "info",
    color: "#3b82f6",
    bgColor: "rgba(59,130,246,0.12)",
    icon: "info",
  },
];

// ── Map Layer Definitions ──────────────────────────────────────
export const LAYERS = [
  { id: "vessels",    label: "Fishing Vessels", color: "#06b6d4", visible: true },
  { id: "zones",      label: "Fishing Zones",   color: "#10b981", visible: true },
  { id: "catch",      label: "Catch Volume",    color: "#f59e0b", visible: true },
  { id: "ocean",      label: "Ocean Conditions",color: "#3b82f6", visible: true },
  { id: "ports",      label: "Ports",           color: "#a855f7", visible: true },
];

// ── Fishing Zone Boundaries (Leaflet bounds) ───────────────────
export const ZONE_BOUNDS = {
  "North West Coast":  [[15, 66], [25, 75]],
  "Gulf of Mannar":    [[7,  78], [12, 84]],
  "North East Coast":  [[14, 80], [22, 90]],
  "Lakshadweep Sea":   [[6,  70], [15, 78]],
  "Andaman Sea":       [[8,  91], [16, 98]],
  "Bay of Bengal S":   [[5,  80], [14, 90]],
  "Arabian Sea S":     [[5,  60], [15, 74]],
};

// ── Basemap tile layers ────────────────────────────────────────
export const BASEMAPS = {
  Satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  "Carto Dark": "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  "Street Map": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  "Ocean Topo": "https://services.arcgisonline.com/arcgis/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}",
};

// ── SST Grid Data (simplified heatmap values by region) ───────
export const SST_ZONES = [
  { zone: "Arabian Sea North", sst: 28.2, lat: 20, lon: 65 },
  { zone: "Arabian Sea South", sst: 29.8, lat: 10, lon: 67 },
  { zone: "Lakshadweep Sea",   sst: 30.1, lat: 10, lon: 73 },
  { zone: "Bay of Bengal N",   sst: 27.6, lat: 18, lon: 85 },
  { zone: "Bay of Bengal S",   sst: 28.9, lat: 9,  lon: 83 },
  { zone: "Andaman Sea",       sst: 29.4, lat: 12, lon: 94 },
];

// ── Chlorophyll Data ───────────────────────────────────────────
export const CHL_ZONES = [
  { zone: "North West Coast", chl: 0.38, lat: 20, lon: 68 },
  { zone: "Gulf of Mannar",   chl: 0.52, lat: 9,  lon: 80 },
  { zone: "North East Coast", chl: 0.29, lat: 18, lon: 85 },
  { zone: "Lakshadweep Sea",  chl: 0.61, lat: 11, lon: 73 },
  { zone: "Andaman Sea",      chl: 0.44, lat: 13, lon: 93 },
];

// ── Navigation Items ───────────────────────────────────────────
export const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",            icon: "layout-dashboard" },
  { id: "map",        label: "Map Explorer",          icon: "map" },
  { id: "analytics",  label: "Fisheries Analytics",   icon: "line-chart" },
  { id: "ocean",      label: "Weather & Ocean",       icon: "waves" },
  { id: "vessels",    label: "Vessel Monitoring",     icon: "anchor" },
  { id: "alerts",     label: "Alerts & Notifications",icon: "bell", badge: 4 },
  { id: "reports",    label: "Reports",               icon: "file-text" },
  { id: "upload",     label: "Data Upload",           icon: "upload-cloud" },
  { id: "settings",   label: "Settings",              icon: "settings" },
  { id: "users",      label: "User Management",       icon: "users" },
];
