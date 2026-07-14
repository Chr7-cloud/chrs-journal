import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";
import { useJournal } from "../context/JournalContext";
import EmptyState from "../components/EmptyState";
import {
  byScenario,
  byEntryLevel,
  byFibType,
  byDirection,
  bySession,
  bySetupQuality,
  mistakeFrequency,
  dayOfWeekWinRates,
  avgEmotionByResult,
  rollingWinRate,
  monthlyPerformance,
  confidenceTrend,
  psychologyTrend,
  rDistribution,
} from "../utils/stats";
import { SCENARIOS, ENTRY_LEVELS, FIB_TYPES, DIRECTIONS, TRADING_SESSIONS, SETUP_QUALITIES } from "../data/constants";

const AXIS = { fill: "#9b9ba8", fontSize: 11 };
const GRID = "rgba(255,255,255,0.06)";

function ChartTooltip({ active, payload, label, fmt }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="glass-deep rounded-lg px-3 py-2 text-xs shadow-xl">
      <div className="text-ink-dim">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="font-semibold tabular-nums text-ink">
          {fmt ? fmt(p.value) : p.value}
        </div>
      ))}
    </div>
  );
}

function ChartPanel({ title, children, empty }) {
  return (
    <div className="glass p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink-dim">{title}</h3>
      {empty ? <p className="py-8 text-center text-sm text-ink-mute">Not enough data yet.</p> : children}
    </div>
  );
}

function BreakdownTable({ title, rows }) {
  return (
    <div className="glass p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink-dim">{title}</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-ink-mute">
            <th className="py-1.5 font-medium">Category</th>
            <th className="py-1.5 text-right font-medium">Trades</th>
            <th className="py-1.5 text-right font-medium">Win %</th>
            <th className="py-1.5 text-right font-medium">P&L</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.category} className="border-b border-border/40 last:border-0">
              <td className="py-1.5">{r.category}</td>
              <td className="py-1.5 text-right text-ink-dim tabular-nums">{r.count}</td>
              <td className="py-1.5 text-right tabular-nums">{r.count > 0 ? `${r.winRate.toFixed(0)}%` : "—"}</td>
              <td className={`py-1.5 text-right font-medium tabular-nums ${r.pnl > 0 ? "text-win" : r.pnl < 0 ? "text-loss" : "text-ink-dim"}`}>
                {r.pnl !== 0 ? `${r.pnl > 0 ? "+" : ""}${r.pnl.toFixed(0)}` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Stats() {
  const { trades } = useJournal();

  const scenarioRows = useMemo(() => byScenario(trades, SCENARIOS), [trades]);
  const entryLevelRows = useMemo(() => byEntryLevel(trades, ENTRY_LEVELS), [trades]);
  const fibTypeRows = useMemo(() => byFibType(trades, FIB_TYPES), [trades]);
  const directionRows = useMemo(() => byDirection(trades, DIRECTIONS.filter((d) => d !== "No Trade")), [trades]);
  const sessionRows = useMemo(() => bySession(trades, TRADING_SESSIONS), [trades]);
  const setupRows = useMemo(() => bySetupQuality(trades, SETUP_QUALITIES), [trades]);
  const mistakes = useMemo(() => mistakeFrequency(trades), [trades]);
  const dowRows = useMemo(() => dayOfWeekWinRates(trades), [trades]);
  const emotionAvg = useMemo(() => avgEmotionByResult(trades), [trades]);
  const rolling = useMemo(() => rollingWinRate(trades), [trades]);
  const monthly = useMemo(() => monthlyPerformance(trades), [trades]);
  const confidence = useMemo(() => confidenceTrend(trades), [trades]);
  const psychTrend = useMemo(() => psychologyTrend(trades), [trades]);
  const rDist = useMemo(() => rDistribution(trades), [trades]);

  if (trades.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-bold text-ink">Stats</h1>
        <EmptyState message="No trades yet — log your first trade to see stats." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-ink">Stats</h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartPanel title="Rolling Win Rate (last 10 trades)" empty={rolling.length < 2}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rolling} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="n" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis domain={[0, 100]} tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <ReferenceLine y={50} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
                <Tooltip content={<ChartTooltip fmt={(v) => `${v.toFixed(0)}%`} />} />
                <Line type="monotone" dataKey="rate" stroke="var(--color-accent)" strokeWidth={2} dot={false} animationDuration={700} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Monthly Performance" empty={monthly.length === 0}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip fmt={(v) => `$${v.toFixed(0)}`} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} animationDuration={700}>
                  {monthly.map((m) => (
                    <Cell key={m.month} fill={m.pnl >= 0 ? "#10b981" : "#f87171"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Weekday Performance ($)" empty={dowRows.every((r) => r.trades === 0)}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dowRows} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip fmt={(v) => `$${v.toFixed(0)}`} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="pnl" radius={[4, 4, 0, 0]} animationDuration={700}>
                  {dowRows.map((r) => (
                    <Cell key={r.day} fill={r.pnl >= 0 ? "#10b981" : "#f87171"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="R-Multiple Distribution" empty={rDist.length === 0}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rDist} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="r" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} tickFormatter={(v) => `${v}R`} />
                <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip fmt={(v) => `${v} trades`} />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={700}>
                  {rDist.map((b) => (
                    <Cell key={b.r} fill={b.r >= 0 ? "#10b981" : "#f87171"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Psychology Trend" empty={psychTrend.length < 2}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={psychTrend} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="n" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis domain={[0, 100]} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip fmt={(v) => `${v}/100`} />} />
                <Line type="monotone" dataKey="score" stroke="var(--color-accent)" strokeWidth={2} dot={false} animationDuration={700} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Confidence Trend (1–10)" empty={confidence.length < 2}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={confidence} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="n" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
                <YAxis domain={[0, 10]} tick={AXIS} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip fmt={(v) => `${v}/10`} />} />
                <Line type="monotone" dataKey="confidence" stroke="#d4af37" strokeWidth={2} dot={false} animationDuration={700} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BreakdownTable title="By Scenario" rows={scenarioRows} />
        <BreakdownTable title="By Entry Level" rows={entryLevelRows} />
        <BreakdownTable title="By Fib Type" rows={fibTypeRows} />
        <BreakdownTable title="By Direction" rows={directionRows} />
        <BreakdownTable title="By Session" rows={sessionRows} />
        <BreakdownTable title="By Setup Quality" rows={setupRows} />
      </div>

      <div className="glass p-4">
        <h3 className="mb-3 text-sm font-semibold text-ink-dim">Mistake Frequency</h3>
        {mistakes.length === 0 ? (
          <p className="text-sm text-ink-mute">No mistake tags logged.</p>
        ) : (
          <div className="space-y-1.5">
            {mistakes.map((m) => {
              const max = mistakes[0].count;
              return (
                <div key={m.mistake} className="flex items-center gap-3">
                  <span className="w-56 shrink-0 truncate text-sm">{m.mistake}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-loss/70 transition-all duration-700"
                      style={{ width: `${(m.count / max) * 100}%`, transitionTimingFunction: "var(--ease-out-expo)" }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-loss">{m.count}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="glass p-4">
        <h3 className="mb-3 text-sm font-semibold text-ink-dim">Average Emotional State</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-win/30 bg-win/10 px-3 py-2">
            <span className="text-sm text-ink-dim">Win days</span>
            <span className="text-sm font-semibold tabular-nums text-win">{emotionAvg.win !== null ? emotionAvg.win.toFixed(2) : "—"}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-loss/30 bg-loss/10 px-3 py-2">
            <span className="text-sm text-ink-dim">Loss days</span>
            <span className="text-sm font-semibold tabular-nums text-loss">{emotionAvg.loss !== null ? emotionAvg.loss.toFixed(2) : "—"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
