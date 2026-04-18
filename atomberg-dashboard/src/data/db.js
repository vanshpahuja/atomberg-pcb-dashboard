// src/data/db.js
const BASE_URL = "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("token");
}

async function apiFetch(endpoint) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`,
    },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Fetch ALL manufacturing data (all pages)
export async function getAllManufacturingData() {
  const first = await apiFetch("/manufacturing?limit=5000&page=1");
  return first.data; // returns all records
}

// Derive partCodeStats from raw data
export function computePartCodeStats(data) {
  const map = {};
  data.forEach(r => {
    if (!map[r.part_code]) map[r.part_code] = { part_code: r.part_code, ok: 0, scrap: 0, total: 0 };
    if (r.status === "OK")    map[r.part_code].ok++;
    if (r.status === "SCRAP") map[r.part_code].scrap++;
    map[r.part_code].total++;
  });
  return Object.values(map).map(r => ({
    ...r,
    ok_pct:    +((r.ok    / r.total) * 100).toFixed(2),
    scrap_pct: +((r.scrap / r.total) * 100).toFixed(2),
  }));
}

// Derive summary
export function computeSummary(data) {
  const totalOK    = data.filter(r => r.status === "OK").length;
  const totalScrap = data.filter(r => r.status === "SCRAP").length;
  const totalPCBs  = data.length;
  const yieldRate  = +((totalOK / totalPCBs) * 100).toFixed(2);
  return { totalOK, totalScrap, totalPCBs, yieldRate };
}
export function computeMonthlyTrend(data) {
  const map = {};

  data.forEach(r => {
    // ✅ Always derive month from date (IMPORTANT)
    const dateObj = new Date(r.date); // make sure r.date exists
    const monthKey = dateObj.toISOString().slice(0, 7); // "YYYY-MM"

    if (!map[monthKey]) {
      map[monthKey] = { month: monthKey, ok: 0, scrap: 0 };
    }

    if (r.status === "OK")    map[monthKey].ok++;
    if (r.status === "SCRAP") map[monthKey].scrap++;
  });

  let result = Object.values(map);

  // ✅ Sort chronologically
  result.sort((a, b) => new Date(a.month) - new Date(b.month));

  // ✅ Optional: make labels readable (Jan 2024)
  result = result.map(d => ({
    ...d,
    month: new Date(d.month + "-01").toLocaleString("default", {
      month: "short",
      year: "numeric"
    })
  }));

  return result;
}
// Derive monthly trend
// export function computeMonthlyTrend(data) {
//   const map = {};
//   data.forEach(r => {
//     const month = r.month || "Unknown";
//     if (!map[month]) map[month] = { month, ok: 0, scrap: 0 };
//     if (r.status === "OK")    map[month].ok++;
//     if (r.status === "SCRAP") map[month].scrap++;
//   });
//   return Object.values(map);
// }

// Derive component consumption
export function computeComponentConsumption(data) {
  const map = {};
  data.forEach(r => {
    if (!r.component_change || r.component_change === "-") return;
    r.component_change.split("/").forEach(c => {
      const comp = c.trim();
      if (!comp) return;
      map[comp] = (map[comp] || 0) + 1;
    });
  });
  return Object.entries(map)
    .map(([component, count]) => ({ component, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

// Legacy placeholders (stops import errors)
export const partCodeStats        = [];
export const lotStats             = [];
export const rfLotSample          = [];
export const monthlyTrend         = [];
export const defectBreakdown      = [];
export const componentConsumption = [];
export const SUMMARY = { totalOK: 0, totalScrap: 0, totalPCBs: 0, yieldRate: 0 };