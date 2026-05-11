# INCOIS Fisheries Intelligence Platform Dashboard

A pixel-perfect, fully functional React dashboard for the INCOIS Fisheries Intelligence Platform — connected to the live MongoDB backend at `https://incois-api.onrender.com`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 |
| Styling | TailwindCSS 3 |
| Animation | Framer Motion 11 |
| Charts | Recharts 2 |
| Map | Leaflet + react-leaflet + leaflet.markercluster |
| Icons | Lucide React |
| State | Zustand |
| Date Picker | react-flatpickr |
| HTTP | Native fetch (with CORS + pagination) |

---

## Folder Structure

```
src/
├── App.jsx                        # Root component — loads API data
├── index.js                       # Entry point
├── index.css                      # Global styles + Tailwind + Leaflet overrides
│
├── layout/
│   └── AppLayout.jsx              # Sidebar + Header + page router
│
├── pages/
│   ├── Dashboard.jsx              # Main dashboard (KPI + Map + Analytics)
│   ├── MapExplorer.jsx            # Full-screen map
│   ├── Analytics.jsx              # Charts analytics page
│   └── PlaceholderPage.jsx        # Coming-soon placeholder
│
├── components/
│   ├── sidebar/
│   │   └── Sidebar.jsx            # Collapsible sidebar with nav + layers
│   ├── header/
│   │   └── Header.jsx             # Topbar with date picker, notifications, avatar
│   ├── kpi/
│   │   └── KPICards.jsx           # 6 animated KPI cards
│   ├── map/
│   │   └── MapPanel.jsx           # Leaflet map with clusters, zones, ports
│   ├── charts/
│   │   └── RightPanel.jsx         # Donut + trend line charts
│   ├── analytics/
│   │   └── AnalyticsCards.jsx     # SST, Chlorophyll, Vessel Density, Zones, Alerts
│   └── alerts/
│       └── AlertsPanel.jsx        # Alerts management page
│
├── hooks/
│   └── useAPI.js                  # Backend API hook + parseRecord + useFilters + computeStats
│
├── data/
│   └── mockData.js                # KPI data, species, zones, basemaps, nav items
│
└── utils/
    ├── helpers.js                 # Formatters, colors, animation helpers
    └── store.js                   # Zustand global state (sidebar, layers, filters, modals)
```

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm start
```

App opens at `http://localhost:3000`.

---

## Backend Connection

The dashboard automatically connects to `https://incois-api.onrender.com`.

**Endpoint discovery order** (first one that returns data wins):
```
/api/occurrence → /api/occurrences → /api/records →
/api/abundance  → /api/catch       → /api/fish    → /api/data
```

**Pagination** is handled automatically:
- Tries `?limit=10000` first (gets everything in one shot)
- Detects `pages`/`totalPages` metadata → fetches all pages
- Detects implicit 50/100-record responses → keeps fetching `?page=N`

> ⚠ The Render free tier sleeps after 15 min of inactivity. First load may take ~30 seconds. The dashboard shows a connecting indicator during this time.

---

## Features

### Dashboard Page
- 6 KPI cards with animated count-up (connected to real record counts)
- Filter bar: species / zone / season / gear (all from live data)
- Interactive Leaflet map with:
  - Real catch records as colored circle markers (cyan=low, amber=medium, red=high)
  - MarkerCluster for dense areas
  - 5 fishing zone boundary polygons
  - 10 major Indian ports (purple markers)
  - Basemap switcher: Satellite, Dark, Street, Ocean Topo
  - Coordinate display on hover
  - Zoom/locate/3D toggle controls
- Right panel: Donut chart (species) + Line chart (monthly trend)
- Bottom analytics row: SST heatmap, Chlorophyll map, Vessel Density hex grid, Top Zones table, Alerts

### Map Explorer
- Full-screen version of the map panel

### Fisheries Analytics
- 6 interactive Recharts visualisations:
  - Monthly catch trend (line)
  - Top species by weight (horizontal bar)
  - Zone catch comparison (bar)
  - Depth distribution (bar)
  - Gear effectiveness (horizontal bar)
  - Seasonal distribution (pie)
- All charts update based on species/zone filters

### Alerts Page
- Filterable alerts list (Critical / Warning / Caution / Info)
- Mark individual or all alerts as read
- Mixed: static alerts + dynamic alerts generated from real data anomalies

---

## Data Record Shape

The dashboard handles any of these MongoDB shapes automatically:

```json
{
  "species": "Yellowfin Tuna",             // or { common, scientific, name }
  "catch_weight_kg": 145.5,               // or catch.species_weight_kg / weight
  "depth_m": 78,                           // or depth
  "fishing_zone": "Bay of Bengal North",   // or zone / location_name
  "gear_type": "Trawl net",               // or gear
  "season": "SW Monsoon",
  "date": "2024-03-15T00:00:00Z",         // or timestamp / observed_at
  "location": { "type": "Point", "coordinates": [80.27, 13.08] },
  // or: latitude/longitude, lat/lon, lat/lng
}
```

---

## Environment

No `.env` needed — the API base URL is set in `src/data/mockData.js`:

```js
export const API_BASE = "https://incois-api.onrender.com";
```

To change it:
```js
export const API_BASE = "http://localhost:3000"; // local development
```
