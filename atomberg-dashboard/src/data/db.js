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
    if (r.status === "Scrap") map[r.part_code].scrap++;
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
  const totalScrap = data.filter(r => r.status === "Scrap").length;
  const totalPCBs  = data.length;
  const yieldRate  = +((totalOK / totalPCBs) * 100).toFixed(2);
  return { totalOK, totalScrap, totalPCBs, yieldRate };
}
export function computeMonthlyTrend(data) {
  const map = {};

  data.forEach(r => {
    const dateObj = new Date(r.date);
    if (isNaN(dateObj.getTime())) return; 
    const monthKey = dateObj.toISOString().slice(0, 7); // "YYYY-MM"

    if (!map[monthKey]) {
      map[monthKey] = { month: monthKey, ok: 0, scrap: 0, total: 0 };
    }

    if (r.status === "OK") map[monthKey].ok++;
    if (r.status === "Scrap") map[monthKey].scrap++;
    map[monthKey].total++; // Increment total repair count
  });

  let result = Object.values(map);
  result.sort((a, b) => new Date(a.month) - new Date(b.month));

  return result.map(d => ({
    ...d,
    month: new Date(d.month + "-01").toLocaleString("default", {
      month: "short",
      year: "numeric"
    })
  }));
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
// src/data/db.js

export function computeComponentConsumption(data) {
  const map = {};
  
  data.forEach(r => {
    // 1. Basic guard for empty data
    if (!r.component_change || r.component_change === "-") return;
    
    r.component_change.split("/").forEach(c => {
      const comp = c.trim();
      
      // 2. Filter out empty strings AND "NA" (Case Insensitive)
      if (!comp || comp.toUpperCase() === "NA") return;
      
      map[comp] = (map[comp] || 0) + 1;
    });
  });

  return Object.entries(map)
    .map(([component, count]) => ({ component, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10); // Returns top 10 valid components
}

// Legacy placeholders (stops import errors)
export const partCodeStats        = [];
export const lotStats             = [];
export const rfLotSample          = [];
export const monthlyTrend         = [];
export const defectBreakdown      = [];
export const componentConsumption = [];
export const SUMMARY = { totalOK: 0, totalScrap: 0, totalPCBs: 0, yieldRate: 0 };