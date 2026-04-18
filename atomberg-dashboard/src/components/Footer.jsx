// components/Footer.jsx
import { C } from "../utils/theme";

export default function Footer({ summary }) {
  return (
    <footer style={{
      borderTop: `1px solid ${C.border}`,
      padding: "14px 28px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 32,
    }}>
      <span style={{ color: C.muted, fontSize: 12 }}>
        Atomberg PCB Repair Analytics · PostgreSQL backend
      </span>
      <span style={{ color: C.muted, fontSize: 12 }}>
        {summary ? `${summary.totalPCBs.toLocaleString()} PCBs · 8 Part Codes` : "Loading..."}
      </span>
    </footer>
  );
}