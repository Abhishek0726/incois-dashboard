import { useState, useEffect, useCallback } from "react";
import { API_BASE } from "../data/mockData";

// ── Generic fetcher with pagination ────────────────────────────
async function fetchWithPagination(path) {
  const variants = [`${path}?limit=10000`, `${path}?limit=500`, path];
  for (const url of variants) {
    try {
      const res = await fetch(`${API_BASE}${url}`, {
        headers: { Accept: "application/json" },
        mode: "cors",
      });
      if (!res.ok) {
        if (res.status === 404) continue;
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      const arr = extractArray(data);
      if (arr.length > 0) {
        // Paginate if metadata found
        const pages = data.pages || data.totalPages || null;
        const limit = data.limit || 50;
        if (pages && pages > 1) {
          const all = [...arr];
          for (let p = 2; p <= pages; p++) {
            try {
              const pr = await fetch(`${API_BASE}${path}?page=${p}&limit=${limit}`, {
                headers: { Accept: "application/json" }, mode: "cors",
              });
              if (pr.ok) all.push(...extractArray(await pr.json()));
            } catch { break; }
          }
          return all;
        }
        // Implicit pagination (exactly 50 or 100)
        if ([25, 50, 100].includes(arr.length)) {
          const all = [...arr];
          for (let p = 2; p <= 20; p++) {
            try {
              const pr = await fetch(`${API_BASE}${path}?page=${p}&limit=${arr.length}`, {
                headers: { Accept: "application/json" }, mode: "cors",
              });
              if (!pr.ok) break;
              const chunk = extractArray(await pr.json());
              if (!chunk.length) break;
              all.push(...chunk);
              if (chunk.length < arr.length) break;
            } catch { break; }
          }
          return all;
        }
        return arr;
      }
    } catch (e) {
      if (e.message?.includes("404")) continue;
    }
  }
  return [];
}

function extractArray(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  for (const k of ["data", "records", "results", "items", "rows", "payload"]) {
    if (Array.isArray(data[k])) return data[k];
  }
  for (const k of Object.keys(data)) {
    if (Array.isArray(data[k])) return data[k];
  }
  return [];
}

// ── useAPI hook ────────────────────────────────────────────────
export function useAPI() {
  const [records, setRecords] = useState([]);
  const [species, setSpecies] = useState([]);
  const [zones, setZones] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState("connecting"); // connecting | online | offline

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setBackendStatus("connecting");

    try {
      // Health check
      const healthRes = await fetch(`${API_BASE}/health`, { mode: "cors" }).catch(() => null);
      if (healthRes?.ok) setBackendStatus("online");

      // Records — try multiple endpoints
      const RECORD_PATHS = [
        "/api/occurrence", "/api/occurrences", "/api/records",
        "/api/abundance",  "/api/catch",       "/api/fish",
        "/api/data",
      ];
      let recs = [];
      for (const p of RECORD_PATHS) {
        try {
          recs = await fetchWithPagination(p);
          if (recs.length > 0) break;
        } catch { continue; }
      }
      setRecords(recs);

      // Species
      try {
        const sp = await fetchWithPagination("/api/species");
        setSpecies(sp);
      } catch { setSpecies([]); }

      // Zones
      try {
        const z = await fetchWithPagination("/api/zones");
        setZones(z);
      } catch { setZones([]); }

      // Stats overview
      const STAT_PATHS = ["/api/stats/overview", "/api/stats", "/api/statistics", "/api/summary"];
      for (const p of STAT_PATHS) {
        try {
          const res = await fetch(`${API_BASE}${p}`, { mode: "cors" });
          if (res.ok) { setStats(await res.json()); break; }
        } catch { continue; }
      }

      if (!recs.length) {
        setBackendStatus("online");
        setError("Backend connected but no records found. Check your MongoDB collection.");
      }
    } catch (err) {
      setBackendStatus("offline");
      setError(
        err.message?.includes("fetch")
          ? "Cannot reach backend. The Render free tier may be sleeping — please wait 30s and refresh."
          : `Backend error: ${err.message}`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { records, species, zones, stats, loading, error, backendStatus, reload: load };
}

// ── parseRecord — normalise any backend record shape ──────────
export function parseRecord(r) {
  if (!r) return null;
  const species =
    typeof r.species === "string"
      ? r.species
      : r.species?.common || r.species?.scientific || r.species?.name || "Unknown";
  const weight =
    Number(r.catch_weight_kg ?? r.catch?.species_weight_kg ?? r.catch_weight ?? r.weight ?? 0) || 0;
  const depth = Number(r.depth_m ?? r.depth ?? 0) || 0;
  const zone = r.fishing_zone ?? r.zone ?? r.location_name ?? "Unknown";
  const gear = r.gear_type ?? r.gear ?? "Unknown";
  const season = r.season ?? "Unknown";
  const dateRaw = r.date ?? r.timestamp ?? r.observed_at ?? null;
  const date = dateRaw ? new Date(dateRaw) : null;

  let lat = null, lon = null;
  if (r.location?.coordinates?.length === 2) {
    [lon, lat] = r.location.coordinates;
  } else if (r.latitude != null) {
    lat = +r.latitude; lon = +r.longitude;
  } else if (r.lat != null) {
    lat = +r.lat; lon = +(r.lon ?? r.lng ?? 0);
  }

  return { species, weight, depth, zone, gear, season, date, lat, lon, raw: r };
}

// ── useFilters hook ────────────────────────────────────────────
export function useFilters(records) {
  const [filters, setFilters] = useState({
    species: "all", zone: "all", season: "all", gear: "all",
    dateFrom: null, dateTo: null,
  });

  const filtered = records.filter((r) => {
    const p = parseRecord(r);
    if (!p) return false;
    if (filters.species !== "all" && p.species !== filters.species) return false;
    if (filters.zone    !== "all" && p.zone    !== filters.zone)    return false;
    if (filters.season  !== "all" && p.season  !== filters.season)  return false;
    if (filters.gear    !== "all" && p.gear    !== filters.gear)    return false;
    if (filters.dateFrom && p.date && p.date < filters.dateFrom) return false;
    if (filters.dateTo   && p.date && p.date > filters.dateTo)   return false;
    return true;
  });

  const resetFilters = () =>
    setFilters({ species: "all", zone: "all", season: "all", gear: "all", dateFrom: null, dateTo: null });

  // Unique values for dropdowns
  const uniqueSpecies = [...new Set(records.map((r) => parseRecord(r)?.species).filter(Boolean).filter(s => s !== "Unknown"))].sort();
  const uniqueZones   = [...new Set(records.map((r) => parseRecord(r)?.zone).filter(Boolean).filter(z => z !== "Unknown"))].sort();
  const uniqueSeasons = [...new Set(records.map((r) => parseRecord(r)?.season).filter(Boolean).filter(s => s !== "Unknown"))].sort();
  const uniqueGears   = [...new Set(records.map((r) => parseRecord(r)?.gear).filter(Boolean).filter(g => g !== "Unknown"))].sort();

  return { filters, setFilters, filtered, resetFilters, uniqueSpecies, uniqueZones, uniqueSeasons, uniqueGears };
}

// ── computeStats from real records ────────────────────────────
export function computeStats(records) {
  const parsed = records.map(parseRecord).filter(Boolean);
  const totalCatch = parsed.reduce((s, p) => s + p.weight, 0);
  const speciesSet = new Set(parsed.map((p) => p.species));
  const zoneSet    = new Set(parsed.map((p) => p.zone).filter((z) => z !== "Unknown"));
  const depths     = parsed.map((p) => p.depth).filter((d) => d > 0);
  const avgDepth   = depths.length ? depths.reduce((a, b) => a + b, 0) / depths.length : 0;

  // Species breakdown
  const spMap = {};
  parsed.forEach((p) => { spMap[p.species] = (spMap[p.species] || 0) + p.weight; });

  // Monthly trend
  const monthMap = {};
  parsed.forEach((p) => {
    if (!p.date) return;
    const k = p.date.toISOString().slice(0, 7);
    monthMap[k] = (monthMap[k] || 0) + p.weight;
  });

  // Zone breakdown
  const zoneW = {}, zoneC = {};
  parsed.forEach((p) => {
    zoneW[p.zone] = (zoneW[p.zone] || 0) + p.weight;
    zoneC[p.zone] = (zoneC[p.zone] || 0) + 1;
  });

  // Gear breakdown
  const gearW = {};
  parsed.forEach((p) => { gearW[p.gear] = (gearW[p.gear] || 0) + p.weight; });

  return {
    total: records.length,
    totalCatch,
    speciesCount: speciesSet.size,
    zoneCount: zoneSet.size,
    avgDepth,
    spMap,
    monthMap,
    zoneW, zoneC,
    gearW,
    parsed,
  };
}
