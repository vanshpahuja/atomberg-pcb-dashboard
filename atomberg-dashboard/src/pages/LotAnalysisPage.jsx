// pages/LotAnalysisPage.jsx
import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis,
} from "recharts";
import { C } from "../utils/theme";
import { getAllManufacturingData } from "../data/db";
import { ChartCard, ChartLegend, CustomTooltip, SectionHeader, YieldBadge } from "../components/ui";

function computeLotStats(data) {
  const map = {};
  data.forEach(r => {
    const lot = r.client_lot_no || r.electrolyte_lot_no || "Unknown";
    if (!map[lot]) map[lot] = { lot, ok: 0, scrap: 0, total: 0, old_pcb: 0, drv_burn: 0, track_damage: 0, comp_change: 0 };
    if (r.status === "OK")    map[lot].ok++;
    if (r.status === "SCRAP") map[lot].scrap++;
    map[lot].total++;
    // defect flags from analysis field
    const a = (r.analysis || "").toUpperCase();
    if (a.includes("OLD PCB"))        map[lot].old_pcb++;
    if (a.includes("DRV BURN"))       map[lot].drv_burn++;
    if (a.includes("TRACK DAMAGE"))   map[lot].track_damage++;
    if (a.includes("COMPONENT") || a.includes("COMP CHANGE")) map[lot].comp_change++;
  });
  return Object.values(map).sort((a, b) => b.total - a.total);
}

function computeRFLotScatter(data) {
  const map = {};
  data.forEach(r => {
    const lot = r.client_lot_no || "Unknown";
    if (!map[lot]) map[lot] = { lot, ok: 0, scrap: 0 };
    if (r.status === "OK")    map[lot].ok++;
    if (r.status === "SCRAP") map[lot].scrap++;
  });
  return Object.values(map);
}

// ─── Lot Selector Pills ───────────────────────────────────────────────────────
function LotSelector({ lots, selected, onChange }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
      {["ALL", ...lots].map(lot => (
        <button
          key={lot}
          onClick={() => onChange(lot)}
          style={{
            padding: "5px 13px", borderRadius: 8,
            border:     `1px solid ${selected === lot ? C.accent1 : C.border}`,
            background: selected === lot ? `${C.accent1}22` : "transparent",
            color:      selected === lot ? C.accent1 : C.muted,
            cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}
        >
          {lot}
        </button>
      ))}
    </div>
  );
}

// ─── Lot Summary Table ────────────────────────────────────────────────────────
function LotTable({ data }) {
  const headers = ["Lot No", "Total PCBs", "OK Repaired", "Scrapped", "Yield %", "OLD PCB", "DRV BURN", "Track Dmg", "Comp Chg"];
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20, marginBottom: 16 }}>
      <p style={{ color: C.text, fontWeight: 700, fontSize: 14, margin: "0 0 16px" }}>Lot Summary Table</p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {headers.map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: C.muted, fontWeight: 600, fontSize: 11, letterSpacing: "0.05em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((l, i) => {
              const has = l.ok > 0 || l.scrap > 0;
              const yld = has ? ((l.ok / (l.ok + l.scrap)) * 100).toFixed(1) : null;
              return (
                <tr key={l.lot} style={{ background: i % 2 === 0 ? "transparent" : "#ffffff05", borderBottom: `1px solid ${C.border}22` }}>
                  <td style={{ padding: "10px 14px", fontWeight: 700, color: C.accent1 }}>{l.lot}</td>
                  <td style={{ padding: "10px 14px" }}>{l.total.toLocaleString()}</td>
                  <td style={{ padding: "10px 14px", color: C.ok    }}>{has ? l.ok.toLocaleString()           : "—"}</td>
                  <td style={{ padding: "10px 14px", color: C.scrap }}>{has ? l.scrap.toLocaleString()        : "—"}</td>
                  <td style={{ padding: "10px 14px" }}>{yld ? <YieldBadge value={yld} /> : "—"}</td>
                  <td style={{ padding: "10px 14px", color: C.muted }}>{l.old_pcb.toLocaleString()}</td>
                  <td style={{ padding: "10px 14px", color: C.muted }}>{l.drv_burn.toLocaleString()}</td>
                  <td style={{ padding: "10px 14px", color: C.muted }}>{l.track_damage.toLocaleString()}</td>
                  <td style={{ padding: "10px 14px", color: C.muted }}>{l.comp_change.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Stacked Bar ──────────────────────────────────────────────────────────────
function LotBarChart({ data }) {
  return (
    <ChartCard title="OK vs Scrap per Lot" subtitle="Lots with repair data only">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="lot" tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="ok"    name="OK"    stackId="a" fill={C.ok}    />
          <Bar dataKey="scrap" name="Scrap" stackId="a" fill={C.scrap} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <ChartLegend items={[{ label: "OK", color: C.ok }, { label: "Scrap", color: C.scrap }]} />
    </ChartCard>
  );
}

// ─── RF Lot Scatter ───────────────────────────────────────────────────────────
function RFLotScatter({ data }) {
  return (
    <ChartCard title="RF Lot — OK vs Scrap" subtitle="Each point = one RF lot">
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 24, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="ok"    name="OK"    tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false}
            label={{ value: "OK Count", fill: C.muted, fontSize: 11, position: "insideBottom", offset: -8 }} />
          <YAxis dataKey="scrap" name="Scrap" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false}
            label={{ value: "Scrap", fill: C.muted, fontSize: 11, angle: -90, position: "insideLeft" }} />
          <ZAxis range={[40, 200]} />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: "3 3" }} />
          <Scatter data={data} fill={C.accent1} fillOpacity={0.75} />
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LotAnalysisPage() {
  const [lotStats,  setLotStats]  = useState([]);
  const [rfScatter, setRfScatter] = useState([]);
  const [selLot,    setSelLot]    = useState("ALL");
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    getAllManufacturingData()
      .then(data => {
        setLotStats(computeLotStats(data));
        setRfScatter(computeRFLotScatter(data));
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted, padding: 40, textAlign: "center" }}>Loading...</div>;
  if (error)   return <div style={{ color: C.scrap, padding: 40, textAlign: "center" }}>Error: {error}</div>;

  const lotNames   = lotStats.map(l => l.lot);
  const filtered   = selLot === "ALL" ? lotStats : lotStats.filter(l => l.lot === selLot);
  const withRepairs = lotStats.filter(l => l.ok > 0 || l.scrap > 0);

  return (
    <>
      <SectionHeader
        title="Lot-Level Analysis"
        subtitle="PCB repair and scrap breakdown per electrolyte lot"
      />
      <LotSelector lots={lotNames} selected={selLot} onChange={setSelLot} />
      <LotTable data={filtered} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <LotBarChart  data={withRepairs} />
        <RFLotScatter data={rfScatter}   />
      </div>
    </>
  );
}