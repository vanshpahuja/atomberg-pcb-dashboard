import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { C } from "../utils/theme";
import { ChartCard, ChartLegend, CustomTooltip } from "../components/ui";
import { 
  getAllManufacturingData, 
  computePartCodeStats, 
  computeSummary, 
  computeMonthlyTrend 
} from "../data/db";

// ─── Part Code Section (With Table/Chart Toggle) ──────────────────────────────
function PartCodeSection({ data }) {
  const [view, setView] = useState("chart");

  return (
    <ChartCard 
      title="OK vs SCRAP by Part Code" 
      subtitle="Detailed breakdown of processed units"
    >
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button 
          onClick={() => setView(view === "chart" ? "table" : "chart")}
          style={{
            padding: "6px 14px",
            borderRadius: "8px",
            fontSize: "11px",
            fontWeight: 700,
            cursor: "pointer",
            background: view === "chart" ? C.accent1 : "#334155",
            color: "#fff",
            border: "none",
            transition: "all 0.2s ease"
          }}
        >
          {view === "chart" ? "📊 SHOW TABLE" : "📈 SHOW CHART"}
        </button>
      </div>

      {view === "chart" ? (
        <>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="part_code" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="ok" name="OK" fill={C.ok} radius={[4, 4, 0, 0]} />
              <Bar dataKey="scrap" name="Scrap" fill={C.scrap} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <ChartLegend items={[{ label: "OK", color: C.ok }, { label: "Scrap", color: C.scrap }]} />
        </>
      ) : (
        <div style={{ height: 310, overflowY: "auto", borderRadius: "8px", border: `1px solid ${C.border}44` }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", color: C.text }}>
            <thead style={{ position: "sticky", top: 0, background: C.card, zIndex: 1 }}>
              <tr style={{ borderBottom: `2px solid ${C.border}`, textAlign: "left" }}>
                <th style={{ padding: "12px 8px", color: C.muted }}>PART CODE</th>
                <th style={{ padding: "12px 8px", color: C.ok }}>OK</th>
                <th style={{ padding: "12px 8px", color: C.scrap }}>SCRAP</th>
                <th style={{ padding: "12px 8px", color: C.muted }}>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.part_code} style={{ borderBottom: `1px solid ${C.border}22` }}>
                  <td style={{ padding: "10px 8px", fontWeight: 700 }}>{row.part_code}</td>
                  <td style={{ padding: "10px 8px" }}>{row.ok.toLocaleString()}</td>
                  <td style={{ padding: "10px 8px" }}>{row.scrap.toLocaleString()}</td>
                  <td style={{ padding: "10px 8px", color: C.muted }}>{row.total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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

// ─── Monthly Trend Chart (Now with Total Repair Count) ────────────────────────
function MonthlyTrendChart({ data }) {
  return (
    <ChartCard title="Monthly Repair Volume" subtitle="Total units processed vs outcomes">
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
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
          <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          
          {/* Total line (dashed for volume reference) */}
          <Area 
            type="monotone" 
            dataKey="total" 
            name="Total Repairs" 
            stroke={C.muted} 
            fill="transparent" 
            strokeDasharray="5 5" 
            strokeWidth={1.5} 
          />
          
          <Area type="monotone" dataKey="ok"    name="OK"    stroke={C.ok}    fill="url(#gOk)"    strokeWidth={2} />
          <Area type="monotone" dataKey="scrap" name="Scrap" stroke={C.scrap} fill="url(#gScrap)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
      <ChartLegend items={[
        { label: "Total Repairs", color: C.muted },
        { label: "OK", color: C.ok }, 
        { label: "Scrap", color: C.scrap }
      ]} />
    </ChartCard>
  );
}

// ─── Main Overview Page ───────────────────────────────────────────────────────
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
      .catch(e => {
        console.error("Dashboard Fetch Error:", e);
        setError(e.message);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>Loading dashboard...</div>;
  if (error)   return <div style={{ color: C.scrap, padding: 40, textAlign: "center" }}>Error: {error}</div>;

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <PartCodeSection data={partCodeStats} />
        <YieldDonut summary={summary} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <MonthlyTrendChart data={monthlyTrend} />
      </div>
    </>
  );
}