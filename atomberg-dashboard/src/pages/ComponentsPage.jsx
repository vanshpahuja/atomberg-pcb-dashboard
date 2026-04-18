// pages/ComponentsPage.jsx
import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { C } from "../utils/theme";
import { ChartCard, CustomTooltip, SectionHeader, MiniBar } from "../components/ui";
import { getAllManufacturingData, computeComponentConsumption } from "../data/db";

// ─── Top 3 Highlight Cards ────────────────────────────────────────────────────
function TopThreeCards({ data }) {
  const colors = [C.accent1, C.accent2, C.accent3];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 20 }}>
      {data.slice(0, 3).map((c, i) => (
        <div key={c.component} style={{
          background: `linear-gradient(135deg, ${C.card}, #1e2d4088)`,
          border: `1px solid ${colors[i]}55`,
          borderRadius: 14,
          padding: "18px 22px",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: colors[i], textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
            #{i + 1} Most Used
          </div>
          <div style={{ fontSize: 26, fontWeight: 900, color: C.text }}>{c.component}</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: colors[i], marginTop: 4 }}>
            {c.count.toLocaleString()} <span style={{ fontSize: 12, fontWeight: 400, color: C.muted }}>units</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Top 10 Usage Bar ─────────────────────────────────────────────────────────
function ComponentBarChart({ data }) {
  return (
    <ChartCard title="Top 10 Component Usage" subtitle="Total units consumed in repairs">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 50 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="component" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" name="Units" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={`hsl(${180 + i * 16}, 70%, ${55 - i * 2}%)`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ─── Radar Chart ─────────────────────────────────────────────────────────────
function ComponentRadar({ data }) {
  return (
    <ChartCard title="Component Radar" subtitle="Relative usage shape (top 8)">
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart data={data.slice(0, 8)} cx="50%" cy="50%" outerRadius={100}>
          <PolarGrid stroke={C.border} />
          <PolarAngleAxis dataKey="component" tick={{ fill: C.muted, fontSize: 10 }} />
          <PolarRadiusAxis tick={{ fill: C.muted, fontSize: 9 }} />
          <Radar name="Usage" dataKey="count" stroke={C.accent1} fill={C.accent1} fillOpacity={0.25} />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ─── Full Ranked Table ────────────────────────────────────────────────────────
function ComponentTable({ data }) {
  const max = data[0]?.count || 1;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20 }}>
      <p style={{ color: C.text, fontWeight: 700, fontSize: 14, margin: "0 0 16px" }}>All Components — Ranked</p>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {["Rank", "Component", "Total Used", "% of Top", "Usage Bar"].map(h => (
              <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: C.muted, fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((c, i) => (
            <tr key={c.component} style={{ borderBottom: `1px solid ${C.border}22` }}>
              <td style={{ padding: "10px 14px", color: C.muted }}>{i + 1}</td>
              <td style={{ padding: "10px 14px", fontWeight: 700, color: C.accent1 }}>{c.component}</td>
              <td style={{ padding: "10px 14px" }}>{c.count.toLocaleString()}</td>
              <td style={{ padding: "10px 14px", color: C.muted }}>{((c.count / max) * 100).toFixed(1)}%</td>
              <td style={{ padding: "10px 14px" }}>
                <MiniBar pct={(c.count / max) * 100} color={`hsl(${180 + i * 16}, 70%, 55%)`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function ComponentsPage() {
  const [components, setComponents] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  useEffect(() => {
    getAllManufacturingData()
      .then(data => setComponents(computeComponentConsumption(data)))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>Loading...</div>;
  if (error)   return <div style={{ color: C.scrap, padding: 40, textAlign: "center" }}>Error: {error}</div>;
  if (!components.length) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>No data found.</div>;

  return (
    <>
      <SectionHeader
        title="Component Consumption"
        subtitle="Top components consumed during PCB repair operations"
      />
      <TopThreeCards data={components} />
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <ComponentBarChart data={components} />
        <ComponentRadar    data={components} />
      </div>
      <div style={{ marginTop: 16 }}>
        <ComponentTable data={components} />
      </div>
    </>
  );
}