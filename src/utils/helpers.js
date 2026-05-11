// ── Number formatters ──────────────────────────────────────────
export const fmt = (n) =>
  typeof n === "number" ? n.toLocaleString("en-IN") : String(n ?? "—");

export const fmtKg = (n) => {
  if (!n || n === 0) return "—";
  if (n >= 1000000) return (n / 1000000).toFixed(2) + " MT";
  if (n >= 1000)    return (n / 1000).toFixed(1) + " MT";
  return Math.round(n) + " kg";
};

export const fmtDepth = (n) => (n > 0 ? `${Math.round(n)} m` : "—");

export const fmtDate = (d) => {
  if (!d) return "N/A";
  if (!(d instanceof Date)) d = new Date(d);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

export const fmtMonth = (isoKey) => {
  const d = new Date(isoKey + "-01");
  return d.toLocaleString("default", { month: "short", year: "2-digit" });
};

// ── Color utilities ────────────────────────────────────────────
export const CHART_COLORS = [
  "#3b82f6", "#06b6d4", "#f59e0b", "#f43f5e",
  "#a855f7", "#10b981", "#ec4899", "#14b8a6",
  "#f97316", "#6366f1",
];

export const catchColor = (weight) => {
  if (weight > 200) return "#f43f5e";
  if (weight > 50)  return "#f59e0b";
  return "#06b6d4";
};

export const catchRadius = (weight) => {
  if (weight > 200) return 9;
  if (weight > 50)  return 6;
  return 5;
};

// ── Top-N from map ─────────────────────────────────────────────
export const topN = (map, n = 5) =>
  Object.entries(map)
    .sort(([, a], [, b]) => b - a)
    .slice(0, n);

// ── Count-up animation helper ──────────────────────────────────
export function animateCount(el, target, duration = 1200, decimals = 0) {
  if (!el) return;
  const steps = 50;
  const inc = target / steps;
  let cur = 0;
  const iv = setInterval(() => {
    cur = Math.min(cur + inc, target);
    el.textContent = decimals > 0 ? cur.toFixed(decimals) : Math.round(cur).toLocaleString("en-IN");
    if (cur >= target) clearInterval(iv);
  }, duration / steps);
}

// ── Validate Indian Ocean bounds ───────────────────────────────
export const inIndianOcean = (lat, lon) =>
  lat >= 1 && lat <= 35 && lon >= 55 && lon <= 100;
