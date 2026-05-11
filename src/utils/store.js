import { create } from "zustand";
import { LAYERS } from "../data/mockData";

export const useDashboardStore = create((set, get) => ({
  // ── Sidebar ──────────────────────────────────────────────────
  sidebarCollapsed: false,
  activePage: "dashboard",
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setActivePage: (page) => set({ activePage: page }),

  // ── Map ──────────────────────────────────────────────────────
  selectedBasemap: "Satellite",
  mapIs3D: false,
  layers: LAYERS.reduce((acc, l) => { acc[l.id] = l.visible; return acc; }, {}),
  mapCoords: { lat: 20.0, lng: 78.0 },
  legendOpen: true,
  setBasemap: (b) => set({ selectedBasemap: b }),
  toggle3D: () => set((s) => ({ mapIs3D: !s.mapIs3D })),
  toggleLayer: (id) => set((s) => ({ layers: { ...s.layers, [id]: !s.layers[id] } })),
  setMapCoords: (c) => set({ mapCoords: c }),
  toggleLegend: () => set((s) => ({ legendOpen: !s.legendOpen })),

  // ── Modals / Panels ──────────────────────────────────────────
  notifOpen: false,
  profileOpen: false,
  selectedRecord: null,
  toggleNotif: () => set((s) => ({ notifOpen: !s.notifOpen, profileOpen: false })),
  toggleProfile: () => set((s) => ({ profileOpen: !s.profileOpen, notifOpen: false })),
  closeAll: () => set({ notifOpen: false, profileOpen: false }),
  selectRecord: (r) => set({ selectedRecord: r }),
  clearRecord: () => set({ selectedRecord: null }),

  // ── Filters ──────────────────────────────────────────────────
  filters: {
    species: "all", zone: "all", season: "all", gear: "all",
    dateFrom: null, dateTo: null,
  },
  setFilter: (key, val) => set((s) => ({ filters: { ...s.filters, [key]: val } })),
  resetFilters: () =>
    set({ filters: { species: "all", zone: "all", season: "all", gear: "all", dateFrom: null, dateTo: null } }),

  // ── Date range ───────────────────────────────────────────────
  dateRange: "May 01, 2024 - May 31, 2024",
  setDateRange: (r) => set({ dateRange: r }),

  // ── Trend period ─────────────────────────────────────────────
  trendPeriod: "Monthly",
  setTrendPeriod: (p) => set({ trendPeriod: p }),
}));
