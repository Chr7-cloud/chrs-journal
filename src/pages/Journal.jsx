import { useMemo, useState } from "react";
import { useJournal } from "../context/JournalContext";
import TradeCard from "../components/TradeCard";
import EmptyState from "../components/EmptyState";
import { SCENARIOS, DIRECTIONS, RESULTS } from "../data/constants";
import { isWinResult, isLossResult, isNeutralResult, toISO } from "../utils/stats";
import { exportTradesCsv } from "../utils/exporters";

const inputClass =
  "rounded-lg border border-border bg-card2/60 px-3 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent/60";

const QUICK_FILTERS = [
  { key: "winners", label: "Winners", fn: (t) => isWinResult(t.result) },
  { key: "losers", label: "Losers", fn: (t) => isLossResult(t.result) },
  { key: "breakeven", label: "Break Even", fn: (t) => isNeutralResult(t.result) },
  { key: "aplus", label: "A+ Setups", fn: (t) => t.setupQuality === "A+" || (t.tags || []).includes("A+") },
  { key: "mistakes", label: "Mistakes", fn: (t) => (t.mistakes || []).length > 0 },
  { key: "perfect", label: "Perfect Execution", fn: (t) => Number(t.executionRating) >= 9 || (t.tags || []).includes("Perfect Trade") },
  { key: "london", label: "London", fn: (t) => t.session === "London" },
  { key: "ny", label: "New York", fn: (t) => t.session === "NY Pre-market" || t.session === "NY Open" },
  { key: "asia", label: "Asia", fn: (t) => t.session === "Asia" },
  {
    key: "week",
    label: "This Week",
    fn: (t) => {
      const now = new Date();
      const day = (now.getDay() + 6) % 7;
      const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
      return t.date >= toISO(monday);
    },
  },
  {
    key: "month",
    label: "This Month",
    fn: (t) => t.date >= toISO(new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
  },
  {
    key: "year",
    label: "This Year",
    fn: (t) => t.date >= toISO(new Date(new Date().getFullYear(), 0, 1)),
  },
  { key: "highrr", label: "High RR (≥3R)", fn: (t) => Number(t.rMultiple) >= 3 },
  { key: "biggestlosers", label: "Biggest Losers", fn: (t) => Number(t.pnl) <= -100 },
];

function searchableText(t) {
  return [
    t.date,
    t.instrument,
    t.scenario,
    t.direction,
    t.result,
    t.fibType,
    t.entryLevel,
    t.session,
    t.marketCondition,
    t.volatility,
    t.setupQuality,
    t.why,
    t.whatWentWell,
    t.lesson,
    t.lessonsLearned,
    t.biggestMistake,
    t.biggestSuccess,
    t.summary,
    (t.notesHtml || "").replace(/<[^>]+>/g, " "),
    ...(t.mistakes || []),
    ...(t.tags || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function Journal() {
  const { trades, deleteTrade, tags } = useJournal();
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState("");
  const [scenario, setScenario] = useState("");
  const [direction, setDirection] = useState("");
  const [activeChips, setActiveChips] = useState([]);
  const [tagFilter, setTagFilter] = useState("");

  const toggleChip = (key) =>
    setActiveChips((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const chipFns = QUICK_FILTERS.filter((c) => activeChips.includes(c.key)).map((c) => c.fn);
    return [...trades]
      .filter((t) => (from ? t.date >= from : true))
      .filter((t) => (to ? t.date <= to : true))
      .filter((t) => (result ? t.result === result : true))
      .filter((t) => (scenario ? t.scenario === scenario : true))
      .filter((t) => (direction ? t.direction === direction : true))
      .filter((t) => (tagFilter ? (t.tags || []).includes(tagFilter) : true))
      .filter((t) => chipFns.every((fn) => fn(t)))
      .filter((t) => (q ? searchableText(t).includes(q) : true))
      .sort((a, b) => b.id - a.id);
  }, [trades, query, from, to, result, scenario, direction, activeChips, tagFilter]);

  const anyFilter = query || from || to || result || scenario || direction || activeChips.length > 0 || tagFilter;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-ink">Journal</h1>
        <button
          type="button"
          onClick={() => exportTradesCsv(filtered)}
          className="btn btn-accent rounded-lg border border-accent bg-accent/20 px-4 py-1.5 text-sm font-medium text-accent hover:bg-accent/30"
        >
          Export CSV
        </button>
      </div>

      <div className="glass p-3">
        <input
          id="journal-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search anything — setup, notes, tags, psychology, instrument…  (Ctrl+K)"
          className={`${inputClass} w-full`}
          aria-label="Search trades"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_FILTERS.map((c) => {
            const on = activeChips.includes(c.key);
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleChip(c.key)}
                className={`btn rounded-full border px-3 py-1 text-xs font-medium ${
                  on
                    ? "border-accent bg-accent/20 text-accent chip-on"
                    : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            From
            <input type="date" className={inputClass} value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            To
            <input type="date" className={inputClass} value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            Result
            <select className={inputClass} value={result} onChange={(e) => setResult(e.target.value)}>
              <option value="">All</option>
              {RESULTS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            Scenario
            <select className={inputClass} value={scenario} onChange={(e) => setScenario(e.target.value)}>
              <option value="">All</option>
              {SCENARIOS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            Direction
            <select className={inputClass} value={direction} onChange={(e) => setDirection(e.target.value)}>
              <option value="">All</option>
              {DIRECTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-mute">
            Tag
            <select className={inputClass} value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
              <option value="">All</option>
              {tags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {anyFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFrom("");
                setTo("");
                setResult("");
                setScenario("");
                setDirection("");
                setActiveChips([]);
                setTagFilter("");
              }}
              className="btn rounded-lg border border-border px-3 py-1.5 text-xs text-ink-dim hover:text-ink"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-ink-mute">
        {filtered.length} trade{filtered.length === 1 ? "" : "s"}
        {anyFilter ? " matching" : ""}
      </div>

      {filtered.length === 0 ? (
        <EmptyState message={trades.length === 0 ? "No trades yet — log your first trade." : "No trades match these filters."} />
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <TradeCard key={t.id} trade={t} onDelete={deleteTrade} />
          ))}
        </div>
      )}
    </div>
  );
}
