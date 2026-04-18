// components/Navbar.jsx

import { C } from "../utils/theme";

const TABS = [
  { id: "overview",   label: "Overview"     },
  { id: "lots",       label: "Lot Analysis" },
  { id: "defects",    label: "Defects"      },
  { id: "components", label: "Components"   },
];

export default function Navbar({ activeTab, onTabChange }) {
  return (
    <header style={{
      background: "#0d1525",
      borderBottom: `1px solid ${C.border}`,
      padding: "0 28px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 58,
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 30, height: 30,
          borderRadius: 8,
          background: `linear-gradient(135deg, ${C.accent1}, ${C.accent2})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, fontWeight: 900, color: "#fff",
        }}>⚡</div>
        <span style={{ fontWeight: 800, fontSize: 15, color: C.text }}>Atomberg</span>
        <span style={{ color: C.muted, fontSize: 13, marginLeft: 4 }}>PCB Repair Analytics</span>
      </div>

      {/* Tab Pills */}
      <nav style={{
        display: "flex", gap: 4,
        background: "#0b0f1a",
        borderRadius: 10,
        padding: 4,
        border: `1px solid ${C.border}`,
      }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            style={{
              padding: "6px 16px",
              borderRadius: 7,
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              transition: "all 0.18s",
              background: activeTab === t.id ? `${C.accent1}22` : "transparent",
              color:      activeTab === t.id ? C.accent1 : C.muted,
              outline:    activeTab === t.id ? `1px solid ${C.accent1}44` : "none",
            }}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Live indicator */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 7, height: 7,
          borderRadius: "50%",
          background: C.ok,
          boxShadow: `0 0 8px ${C.ok}`,
        }} />
        <span style={{ color: C.muted, fontSize: 12 }}>Live · PostgreSQL</span>
      </div>
    </header>
  );
}
