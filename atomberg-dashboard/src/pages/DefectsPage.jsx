// pages/DefectsPage.jsx
import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { C } from "../utils/theme";
import { getAllManufacturingData } from "../data/db";
import { ChartCard, CustomTooltip, SectionHeader } from "../components/ui";

const DEFECT_COLORS = {
  "OLD PCB":         "#6366f1",
  "DRV BURN":        "#f97316",
  "TRACK DAMAGE":    "#eab308",
  "CHILD CARD":      "#8b5cf6",
  "BARCODE MISSING": "#06b6d4",
  "WATER DAMAGE":    "#3b82f6",
  "NOT WORKING":     "#ef4444",
  "FOUND OK":        "#22c55e",
};

const DEFECT_ICONS = {
  "OLD PCB": "🔋", "DRV BURN": "🔥", "TRACK DAMAGE": "⚡",
  "CHILD CARD": "🃏", "BARCODE MISSING": "📎", "WATER DAMAGE": "💧",
};

function computeDefectBreakdown(data) {
  const map = {};
  const totalPCBs = data.length; // The denominator for your calculation

  data.forEach(r => {
    const defect = (r.failure_reason || "").trim().toUpperCase();
    if (!defect || defect === "-") return;
    map[defect] = (map[defect] || 0) + 1;
  });

  return Object.entries(map)
    .map(([name, value], i) => ({
      name,
      value,
      // Logic: (Defect Count / Total PCBs) * 100
      pcbShare: ((value / totalPCBs) * 100).toFixed(2),
      color: DEFECT_COLORS[name] || `hsl(${i * 47}, 70%, 55%)`,
    }))
    .sort((a, b) => b.value - a.value);
}

// ─── Defect Summary Cards ─────────────────────────────────────────────────────
function DefectCards({ data }) {
  const total  = data.reduce((a, b) => a + b.value, 0);
  const maxVal = data[0]?.value || 1;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 16 }}>
      {data.slice(0, 6).map(d => (
        <div key={d.name} style={{
          background: C.card, border: `1px solid ${d.color}44`,
          borderRadius: 14, padding: "18px 20px",
          boxShadow: `0 0 20px ${d.color}18`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ color: C.muted, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>
                {d.name}
              </p>
              <p style={{ color: d.color, fontSize: 28, fontWeight: 800, margin: "6px 0 2px", fontFamily: "monospace" }}>
                {d.value.toLocaleString() }
              </p>
              <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>
                {((d.value / total) * 100).toFixed(1)}% of all defects
              </p>
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: "50%",
              background: `${d.color}22`, border: `2px solid ${d.color}44`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
            }}>
              {DEFECT_ICONS[d.name] || "⚙️"}
            </div>
          </div>
          <div style={{ marginTop: 12, height: 4, borderRadius: 4, background: C.border }}>
            <div style={{
              height: "100%", borderRadius: 4, background: d.color,
              width: `${(d.value / maxVal) * 100}%`,
              transition: "width 0.5s ease",
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Pie Chart ────────────────────────────────────────────────────────────────
function DefectPie({ data }) {
  return (
    <ChartCard title="Defect Distribution" subtitle="Proportional share of each defect type">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data} cx="50%" cy="50%" outerRadius={120} paddingAngle={2}
            dataKey="value" nameKey="name"
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            labelLine={{ stroke: C.muted }}
          >
            {data.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ─── Ranked Horizontal Bar ────────────────────────────────────────────────────
function DefectRankBar({ data }) {
  const sorted = [...data].sort((a, b) => b.value - a.value);
  return (
    <ChartCard title="Defect Volume Ranking" subtitle="Sorted by count — largest first">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 5, right: 20, left: 70, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
          <XAxis type="number" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="value" name="Count" radius={[0, 4, 4, 0]}>
            {sorted.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DefectsPage() {
  const [defects, setDefects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    getAllManufacturingData()
      .then(data => setDefects(computeDefectBreakdown(data)))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>Loading...</div>;
  if (error)   return <div style={{ color: C.scrap, padding: 40, textAlign: "center" }}>Error: {error}</div>;
  if (!defects.length) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>No defect data found.</div>;

  return (
    <>
      <SectionHeader title="Defect Analysis" subtitle="Root cause breakdown of scrapped PCBs" />
      <DefectCards data={defects} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <DefectPie      data={defects} />
        <DefectRankBar  data={defects} />
      </div>
    </>
  );
}