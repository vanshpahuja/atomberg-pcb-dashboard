# Atomberg PCB Repair Analytics Dashboard

A React + Recharts dashboard for PCB repair data analytics, structured component-by-component.

## 📁 Project Structure

```
atomberg-dashboard/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                        # React root mount
    ├── App.jsx                         # Root: wires Navbar + Pages + Footer
    │
    ├── utils/
    │   └── theme.js                    # Colour palette constants (C.ok, C.scrap …)
    │
    ├── data/
    │   └── db.js                       # All data (swap with real pg fetch calls)
    │
    ├── components/
    │   ├── Navbar.jsx                  # Top nav with tab pills + live indicator
    │   ├── Footer.jsx                  # Bottom stats bar
    │   └── ui/
    │       └── index.jsx               # Reusable primitives:
    │                                   #   KPICard, ChartCard, ChartLegend,
    │                                   #   CustomTooltip, SectionHeader,
    │                                   #   LoadingScreen, YieldBadge, MiniBar
    │
    └── pages/
        ├── OverviewPage.jsx            # KPIs + Part-Code bar + Yield donut + Trend + Scrap%
        ├── LotAnalysisPage.jsx         # Lot selector + table + stacked bar + RF scatter
        ├── DefectsPage.jsx             # Defect cards + pie + ranked bar
        └── ComponentsPage.jsx          # Top-3 cards + usage bar + radar + ranked table
```

## 🚀 Getting Started

```bash
npm install
npm run dev
```

## 🔌 Connecting to PostgreSQL

In `src/data/db.js`, replace each exported constant with a real API call:

```js
// Example: replace static array with a fetch
export async function fetchPartCodeStats() {
  const res = await fetch("/api/part-code-stats");
  return res.json();
}
```

Suggested SQL queries per dataset:

```sql
-- partCodeStats
SELECT part_code,
       SUM(ok_count)    AS ok,
       SUM(scrap_count) AS scrap,
       SUM(ok_count) + SUM(scrap_count) AS total
FROM pcb_repairs
GROUP BY part_code;

-- lotStats
SELECT electrolyte_lot_no AS lot,
       SUM(count)            AS total,
       SUM(ok_count)         AS ok,
       SUM(scrap_count)      AS scrap,
       SUM(old_pcb)          AS old_pcb,
       SUM(drv_burn)         AS drv_burn,
       SUM(track_damage)     AS track_damage,
       SUM(component_change) AS comp_change
FROM master
GROUP BY electrolyte_lot_no;

-- defectBreakdown
SELECT 'OLD PCB'         AS name, SUM(old_pcb)          AS value FROM master
UNION ALL
SELECT 'DRV BURN',              SUM(drv_burn)           FROM master
UNION ALL
SELECT 'TRACK DAMAGE',          SUM(track_damage)       FROM master
UNION ALL
SELECT 'CHILD CARD',            SUM(child_card)         FROM master
UNION ALL
SELECT 'BARCODE MISSING',       SUM(barcode_missing)    FROM master
UNION ALL
SELECT 'WATER DAMAGE',          SUM(water_damage)       FROM master;

-- componentConsumption
SELECT row_labels AS component, SUM(total_count) AS count
FROM component_consumption
GROUP BY row_labels
ORDER BY count DESC
LIMIT 10;

-- monthlyTrend
SELECT TO_CHAR(repair_date, 'Mon ''YY') AS month,
       COUNT(*) FILTER (WHERE status = 'OK')    AS ok,
       COUNT(*) FILTER (WHERE status = 'SCRAP') AS scrap
FROM pcb_serial_no
GROUP BY month
ORDER BY MIN(repair_date);
```

## 🧩 Component Responsibilities

| File | Responsibility |
|---|---|
| `utils/theme.js` | Single source of truth for all colours |
| `data/db.js` | All data — static now, replace with API |
| `components/ui/index.jsx` | Primitive building blocks used everywhere |
| `components/Navbar.jsx` | Navigation + branding + tab routing |
| `components/Footer.jsx` | Summary stats footer |
| `pages/OverviewPage.jsx` | High-level KPIs and trends |
| `pages/LotAnalysisPage.jsx` | Per-lot repair + scrap breakdown |
| `pages/DefectsPage.jsx` | Defect root-cause analysis |
| `pages/ComponentsPage.jsx` | Component consumption analytics |
