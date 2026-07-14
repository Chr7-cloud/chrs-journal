# Chr's Journal

A personal, fully local day trading journal for logging and analyzing MNQ (Micro E-mini Nasdaq) futures trades using Ivan Garagulya's trading system — with draft autosave, screenshot attachments, deep psychology tracking, and a premium dark galaxy interface.

No backend, no login, no cloud — trade data lives in your browser's `localStorage`; screenshots live in IndexedDB.

## Running it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build a static production bundle:

```bash
npm run build
npm run preview
```

## Pages

- **Dashboard** — 24 live metrics (balance, drawdown, expectancy, streaks, execution/psychology/discipline scores…), animated equity curve, 30-day heatmap, last 10 trades
- **Log Trade** — full trade entry with **automatic draft persistence** (survives navigation, refresh and tab closure), drag-and-drop / Ctrl+V screenshot uploads, expanded trade metrics, pre-trade checklist, deep pre/post-trade psychology, rich text notes, mistake tags and custom tags
- **Journal** — instant keyword search, quick filter chips (winners, A+ setups, sessions, high RR…), expandable detail cards with screenshot galleries, CSV export
- **Calendar** — monthly P&L calendar with per-day scores and drill-down, 6-month performance heatmap, weekly totals
- **Stats** — rolling win rate, monthly/weekday performance, R-distribution, psychology and confidence trends, breakdowns by scenario/entry/fib/direction/session/setup quality
- **Settings** — appearance (accent color, galaxy/particle/animation/glow intensity), export to CSV/Excel/PDF, full JSON backup with screenshots, backup import, data reset

## Keyboard shortcuts

- `Alt+1…6` — switch pages · `Ctrl+K` — search journal · `Ctrl+V` — paste screenshot on Log Trade · `Esc` — close dialogs

## Data

Trade data lives in `localStorage` under `chrsJournal.*` keys; screenshots live in IndexedDB (`chrs-journal` database) — both scoped to whatever origin you run the dev server on. Clearing your browser's site data (or Settings → Clear All Data) wipes it permanently, so use Settings → Full Backup regularly.
