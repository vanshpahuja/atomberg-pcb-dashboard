// pages/OverviewPage.jsx
import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { C } from "../utils/theme";
import { ChartCard, ChartLegend, CustomTooltip } from "../components/ui";
import { getAllManufacturingData, computePartCodeStats, computeSummary, computeMonthlyTrend } from "../data/db";

// ─── Part Code Bar Chart ──────────────────────────────────────────────────────
function PartCodeBarChart({ data }) {
  return (
    <ChartCard title="OK vs SCRAP by Part Code" subtitle="Total units processed per part code">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="part_code" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="ok"    name="OK"    fill={C.ok}    radius={[4, 4, 0, 0]} />
          <Bar dataKey="scrap" name="Scrap" fill={C.scrap} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <ChartLegend items={[{ label: "OK", color: C.ok }, { label: "Scrap", color: C.scrap }]} />
    </ChartCard>
  );
}

// ─── Yield Donut ──────────────────────────────────────────────────────────────
function YieldDonut({ summary }) {
  const data = [
    { name: "OK",    value: summary.totalOK    },
    { name: "Scrap", value: summary.totalScrap },
  ];
  return (
    <ChartCard title="Overall Yield">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={3} dataKey="value">
            <Cell fill={C.ok}    />
            <Cell fill={C.scrap} />
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div style={{ textAlign: "center", marginTop: -8 }}>
        <p style={{ color: C.text, fontWeight: 800, fontSize: 22, margin: 0 }}>{summary.yieldRate}%</p>
        <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>Yield Rate</p>
      </div>
      <ChartLegend items={[
        { label: `OK — ${summary.totalOK.toLocaleString()}`,       color: C.ok    },
        { label: `Scrap — ${summary.totalScrap.toLocaleString()}`, color: C.scrap },
      ]} />
    </ChartCard>
  );
}

// ─── Monthly Trend ────────────────────────────────────────────────────────────
function MonthlyTrendChart({ data }) {
  return (
    <ChartCard title="Monthly Repair Trend" subtitle="OK vs Scrap per month">
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="gOk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={C.ok}    stopOpacity={0.3} />
              <stop offset="95%" stopColor={C.ok}    stopOpacity={0}   />
            </linearGradient>
            <linearGradient id="gScrap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={C.scrap} stopOpacity={0.3} />
              <stop offset="95%" stopColor={C.scrap} stopOpacity={0}   />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="ok"    name="OK"    stroke={C.ok}    fill="url(#gOk)"    strokeWidth={2} />
          <Area type="monotone" dataKey="scrap" name="Scrap" stroke={C.scrap} fill="url(#gScrap)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
      <ChartLegend items={[{ label: "OK", color: C.ok }, { label: "Scrap", color: C.scrap }]} />
    </ChartCard>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function OverviewPage() {
  const [partCodeStats, setPartCodeStats] = useState([]);
  const [monthlyTrend,  setMonthlyTrend]  = useState([]);
  const [summary,       setSummary]       = useState({ totalOK: 0, totalScrap: 0, totalPCBs: 0, yieldRate: 0 });
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);

  useEffect(() => {
    getAllManufacturingData()
      .then(data => {
        setPartCodeStats(computePartCodeStats(data));
        setMonthlyTrend(computeMonthlyTrend(data));
        setSummary(computeSummary(data));
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>Loading data...</div>;
  if (error)   return <div style={{ color: C.scrap, padding: 40, textAlign: "center" }}>Error: {error}</div>;

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <PartCodeBarChart data={partCodeStats} />
        <YieldDonut summary={summary} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <MonthlyTrendChart data={monthlyTrend} />
      </div>
    </>
  );
}