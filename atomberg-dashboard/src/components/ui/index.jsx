// components/ui/index.jsx
// Reusable primitive UI components used across all pages

import { C } from "../../utils/theme";

// ─── CUSTOM RECHARTS TOOLTIP ────────────────────────────────────────────────
export const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1a2540",
      border: `1px solid ${C.border}`,
      borderRadius: 10,
      padding: "10px 16px",
      fontSize: 12,
      boxShadow: "0 8px 32px #00000088",
    }}>
      <p style={{ color: C.accent1, fontWeight: 700, marginBottom: 6, fontSize: 13 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: "2px 0" }}>
          {p.name}: <strong>{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

// ─── KPI METRIC CARD ────────────────────────────────────────────────────────
export const KPICard = ({ title, value, sub, color, icon, trend }) => (
  <div style={{
    background: `linear-gradient(135deg, ${C.card} 60%, ${color}18)`,
    border: `1px solid ${color}44`,
    borderRadius: 16,
    padding: "20px 24px",
    position: "relative",
    overflow: "hidden",
    boxShadow: `0 0 24px ${color}22`,
  }}>
    <div style={{ position: "absolute", top: 12, right: 16, fontSize: 28, opacity: 0.18 }}>{icon}</div>
    <p style={{ color: C.muted, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", margin: 0 }}>
      {title}
    </p>
    <p style={{ color, fontSize: 32, fontWeight: 800, margin: "6px 0 2px", fontFamily: "monospace" }}>
      {value}
    </p>
    {sub && <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>{sub}</p>}
    {trend != null && (
      <div style={{
        marginTop: 10,
        padding: "4px 10px",
        borderRadius: 20,
        display: "inline-block",
        background: trend >= 0 ? "#22d3a022" : "#f43f5e22",
        color: trend >= 0 ? C.ok : C.scrap,
        fontSize: 12,
        fontWeight: 700,
      }}>
        {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}%
      </div>
    )}
  </div>
);

// ─── CHART WRAPPER CARD ──────────────────────────────────────────────────────
export const ChartCard = ({ children, title, subtitle }) => (
  <div style={{
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 16,
    padding: "20px 20px 12px",
  }}>
    {title && (
      <div style={{ marginBottom: 16 }}>
        <p style={{ color: C.text, fontWeight: 700, fontSize: 14, margin: 0 }}>{title}</p>
        {subtitle && (
          <p style={{ color: C.muted, fontSize: 12, margin: "3px 0 0" }}>{subtitle}</p>
        )}
      </div>
    )}
    {children}
  </div>
);

// ─── LEGEND ROW ──────────────────────────────────────────────────────────────
export const ChartLegend = ({ items }) => (
  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
    {items.map(({ label, color }) => (
      <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
        <span style={{ color: C.muted, fontSize: 12 }}>{label}</span>
      </div>
    ))}
  </div>
);

// ─── PAGE SECTION HEADER ─────────────────────────────────────────────────────
export const SectionHeader = ({ title, subtitle }) => (
  <div style={{ marginBottom: 24 }}>
    <h2 style={{ color: C.text, fontSize: 19, fontWeight: 700, margin: 0 }}>{title}</h2>
    {subtitle && (
      <p style={{ color: C.muted, fontSize: 13, margin: "4px 0 0" }}>{subtitle}</p>
    )}
  </div>
);

// ─── LOADING SCREEN ──────────────────────────────────────────────────────────
export const LoadingScreen = () => (
  <div style={{
    minHeight: "100vh",
    background: C.bg,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    fontFamily: "system-ui",
  }}>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <div style={{
      width: 48, height: 48,
      border: `3px solid #1e2d40`,
      borderTop: `3px solid #38bdf8`,
      borderRadius: "50%",
      animation: "spin 0.9s linear infinite",
    }} />
    <p style={{ color: C.muted, fontSize: 13 }}>Connecting to PostgreSQL…</p>
  </div>
);

// ─── STATUS BADGE ────────────────────────────────────────────────────────────
export const YieldBadge = ({ value }) => {
  const pct = parseFloat(value);
  const good = pct > 60;
  return (
    <span style={{
      padding: "3px 9px",
      borderRadius: 6,
      fontSize: 12,
      fontWeight: 700,
      background: good ? "#22d3a022" : "#f43f5e22",
      color: good ? C.ok : C.scrap,
    }}>
      {value}%
    </span>
  );
};

// ─── INLINE PROGRESS BAR ─────────────────────────────────────────────────────
export const MiniBar = ({ pct, color }) => (
  <div style={{ height: 6, borderRadius: 3, background: C.border, width: 140 }}>
    <div style={{
      height: "100%",
      borderRadius: 3,
      background: color,
      width: `${Math.min(pct, 100)}%`,
      transition: "width 0.4s ease",
    }} />
  </div>
);
