import { useMemo, useState } from "react";
import { useJournal } from "../context/JournalContext";
import TradeCard from "../components/TradeCard";
import {
  groupByDate,
  totalPnl,
  isCountedTrade,
  toISO,
  yearHeatmap,
  executionScore,
  psychologyScore,
  disciplineScore,
} from "../utils/stats";
import { getMonthWeeks } from "../utils/calendarGrid";
import { DAYS_OF_WEEK } from "../data/constants";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function dayStatus(dayTrades, isWeekend) {
  const counted = dayTrades.filter(isCountedTrade);
  if (counted.length > 0) {
    const pnl = totalPnl(dayTrades);
    return pnl > 0 ? "win" : pnl < 0 ? "loss" : "flat";
  }
  if (dayTrades.length > 0) return "notrade";
  return isWeekend ? "weekend" : "empty";
}

const CELL_CLASS = {
  win: "bg-win/12 border-win/40",
  loss: "bg-loss/12 border-loss/40",
  flat: "bg-gold/12 border-gold/40",
  notrade: "bg-gold/8 border-gold/25",
  weekend: "bg-white/2 border-border/50",
  empty: "bg-card/60 border-border",
};

const PNL_CLASS = {
  win: "text-win",
  loss: "text-loss",
  flat: "text-gold",
  notrade: "text-gold",
  weekend: "text-ink-mute",
  empty: "text-ink-mute",
};

function ScoreDot({ value, title }) {
  if (value === null) return null;
  const color = value >= 70 ? "bg-win" : value >= 40 ? "bg-gold" : "bg-loss";
  return <span title={`${title}: ${Math.round(value)}`} className={`h-1.5 w-1.5 rounded-full ${color}`} />;
}

function heatColor(pnl, maxAbs) {
  if (pnl === 0) return "rgba(255,255,255,0.05)";
  const t = Math.min(Math.abs(pnl) / (maxAbs || 1), 1);
  const alpha = 0.15 + t * 0.75;
  return pnl > 0 ? `rgba(16,185,129,${alpha})` : `rgba(248,113,113,${alpha})`;
}

export default function CalendarPage() {
  const { trades, deleteTrade } = useJournal();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(null);

  const byDate = useMemo(() => groupByDate(trades), [trades]);
  const weeks = useMemo(() => getMonthWeeks(year, month), [year, month]);
  const heat = useMemo(() => yearHeatmap(trades, 26), [trades]);
  const heatMax = useMemo(() => Math.max(...heat.map((d) => Math.abs(d.pnl)), 1), [heat]);

  const goPrev = () => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else setMonth((m) => m - 1);
    setSelected(null);
  };
  const goNext = () => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else setMonth((m) => m + 1);
    setSelected(null);
  };

  const selectedTrades = selected ? (byDate[selected] || []).sort((a, b) => b.id - a.id) : [];

  // Group heat data into columns (weeks)
  const heatCols = useMemo(() => {
    const cols = [];
    for (let i = 0; i < heat.length; i += 7) cols.push(heat.slice(i, i + 7));
    return cols;
  }, [heat]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink">Calendar</h1>
        <div className="flex items-center gap-3">
          <button type="button" onClick={goPrev} aria-label="Previous month" className="btn glass rounded-lg px-3 py-1.5 text-sm text-ink-dim hover:text-ink">
            ←
          </button>
          <span className="w-40 text-center text-sm font-semibold text-ink">
            {MONTH_NAMES[month]} {year}
          </span>
          <button type="button" onClick={goNext} aria-label="Next month" className="btn glass rounded-lg px-3 py-1.5 text-sm text-ink-dim hover:text-ink">
            →
          </button>
        </div>
      </div>

      <div className="glass p-4">
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-ink-mute">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className="pb-1">
              {d}
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1.5">
              {week.map((d, di) => {
                if (!d) return <div key={di} className="aspect-square rounded-lg" />;
                const iso = toISO(d);
                const dayTrades = byDate[iso] || [];
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                const status = dayStatus(dayTrades, isWeekend);
                const pnl = totalPnl(dayTrades);
                const isSelected = selected === iso;
                const exec = dayTrades.length ? executionScore(dayTrades) : null;
                const psych = dayTrades.length ? psychologyScore(dayTrades) : null;
                const disc = dayTrades.length ? disciplineScore(dayTrades) : null;
                return (
                  <button
                    key={di}
                    type="button"
                    onClick={() => setSelected(isSelected ? null : iso)}
                    className={`btn flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border p-1 text-xs ${
                      CELL_CLASS[status]
                    } ${isSelected ? "ring-2 ring-accent" : ""}`}
                  >
                    <span className="text-ink">{d.getDate()}</span>
                    {dayTrades.length > 0 && (
                      <>
                        <span className={`text-[10px] font-semibold tabular-nums ${PNL_CLASS[status]}`}>
                          {pnl > 0 ? "+" : ""}
                          {pnl.toFixed(0)}
                        </span>
                        <span className="text-[9px] text-ink-mute">{dayTrades.length}×</span>
                        <span className="flex gap-0.5">
                          <ScoreDot value={exec} title="Execution" />
                          <ScoreDot value={psych} title="Psychology" />
                          <ScoreDot value={disc} title="Discipline" />
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <div className="glass rise-in p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">{selected}</h2>
            <button type="button" onClick={() => setSelected(null)} className="btn text-xs text-ink-dim hover:text-ink">
              Close ✕
            </button>
          </div>
          {selectedTrades.length === 0 ? (
            <p className="text-sm text-ink-mute">No trades logged this day.</p>
          ) : (
            <div className="space-y-3">
              {selectedTrades.map((t) => (
                <TradeCard key={t.id} trade={t} onDelete={deleteTrade} />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="glass p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-dim">Performance Heatmap — last 6 months</h2>
        <div className="overflow-x-auto pb-1">
          <div className="flex gap-1" style={{ minWidth: heatCols.length * 16 }}>
            {heatCols.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-1">
                {col.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.date}${d.count ? ` — $${d.pnl.toFixed(0)} (${d.count} trade${d.count > 1 ? "s" : ""})` : ""}`}
                    className="h-3 w-3 rounded-[3px] transition-transform hover:scale-125"
                    style={{ background: d.count ? heatColor(d.pnl, heatMax) : "rgba(255,255,255,0.04)" }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 text-[10px] text-ink-mute">
          <span>Loss</span>
          {[-1, -0.5, 0, 0.5, 1].map((v) => (
            <span key={v} className="h-3 w-3 rounded-[3px]" style={{ background: v === 0 ? "rgba(255,255,255,0.05)" : heatColor(v * heatMax, heatMax) }} />
          ))}
          <span>Profit</span>
        </div>
      </div>

      <div className="glass p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-dim">Weekly P&L — {MONTH_NAMES[month]}</h2>
        <div className="space-y-1.5">
          {weeks.map((week, wi) => {
            const weekTotal = week.reduce((sum, d) => {
              if (!d) return sum;
              return sum + totalPnl(byDate[toISO(d)] || []);
            }, 0);
            const first = week.find((d) => d);
            const last = [...week].reverse().find((d) => d);
            return (
              <div key={wi} className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-1.5 text-sm">
                <span className="text-ink-dim">
                  Week {wi + 1} ({first?.getDate()}–{last?.getDate()})
                </span>
                <span className={`font-semibold tabular-nums ${weekTotal > 0 ? "text-win" : weekTotal < 0 ? "text-loss" : "text-ink-mute"}`}>
                  {weekTotal > 0 ? "+" : ""}
                  {weekTotal.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
