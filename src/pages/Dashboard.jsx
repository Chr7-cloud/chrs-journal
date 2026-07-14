import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useJournal } from "../context/JournalContext";
import StatCard from "../components/StatCard";
import EquityCurve from "../components/EquityCurve";
import CalendarHeatmapStrip from "../components/CalendarHeatmapStrip";
import ResultBadge from "../components/ResultBadge";
import EmptyState from "../components/EmptyState";
import {
  totalPnl,
  winRate,
  profitFactor,
  currentStreak,
  longestStreaks,
  profitableDaysCount,
  equityCurveData,
  last30DaysHeatmap,
  avgWinner,
  avgLoser,
  avgRR,
  expectancy,
  bestWorstDay,
  periodPnl,
  accountHighAndDrawdown,
  avgHoldingTime,
  executionScore,
  psychologyScore,
  disciplineScore,
  isCountedTrade,
} from "../utils/stats";

const money = (v) =>
  `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
const moneySigned = (v) => `${v > 0 ? "+" : v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

function Group({ title, children }) {
  return (
    <div>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-mute">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const { trades, settings, currentBalance } = useJournal();

  const m = useMemo(() => {
    const counted = trades.filter(isCountedTrade);
    const { high, drawdown } = accountHighAndDrawdown(trades, settings.startingBalance);
    const { best, worst } = bestWorstDay(trades);
    const streaks = longestStreaks(trades);
    return {
      pnl: totalPnl(trades),
      wr: winRate(trades),
      pf: profitFactor(trades),
      streak: currentStreak(trades),
      profitableDays: profitableDaysCount(trades),
      totalTrades: counted.length,
      avgWin: avgWinner(trades),
      avgLoss: avgLoser(trades),
      avgR: avgRR(trades),
      expectancy: expectancy(trades),
      high,
      drawdown,
      best,
      worst,
      weekly: periodPnl(trades, "week"),
      monthly: periodPnl(trades, "month"),
      yearly: periodPnl(trades, "year"),
      holding: avgHoldingTime(trades),
      execScore: executionScore(trades),
      psychScore: psychologyScore(trades),
      discScore: disciplineScore(trades),
      longestWin: streaks.win,
      longestLoss: streaks.loss,
    };
  }, [trades, settings.startingBalance]);

  const equity = useMemo(() => equityCurveData(trades, settings.startingBalance), [trades, settings.startingBalance]);
  const heatmap = useMemo(() => last30DaysHeatmap(trades), [trades]);
  const recent = useMemo(() => [...trades].sort((a, b) => b.id - a.id).slice(0, 10), [trades]);

  return (
    <div className="space-y-6">
      <Group title="Account">
        <StatCard label="Balance" numeric={currentBalance} format={money} tone="accent" />
        <StatCard label="Account High" numeric={m.high} format={money} />
        <StatCard label="Drawdown" numeric={m.drawdown} format={money} tone={m.drawdown > 0 ? "loss" : "default"} />
        <StatCard label="Total P&L" numeric={m.pnl} format={moneySigned} tone={m.pnl >= 0 ? "win" : "loss"} />
        <StatCard
          label="Weekly P&L"
          numeric={m.weekly}
          format={moneySigned}
          tone={m.weekly > 0 ? "win" : m.weekly < 0 ? "loss" : "default"}
        />
        <StatCard
          label="Monthly P&L"
          numeric={m.monthly}
          format={moneySigned}
          tone={m.monthly > 0 ? "win" : m.monthly < 0 ? "loss" : "default"}
        />
      </Group>

      <Group title="Performance">
        <StatCard label="Total Trades" numeric={m.totalTrades} format={(v) => Math.round(v).toString()} />
        <StatCard label="Win Rate" numeric={m.wr} format={(v) => `${v.toFixed(1)}%`} />
        <StatCard label="Profit Factor" value={Number.isFinite(m.pf) ? m.pf.toFixed(2) : "∞"} />
        <StatCard label="Expectancy" numeric={m.expectancy} format={moneySigned} tone={m.expectancy >= 0 ? "win" : "loss"} />
        <StatCard label="Avg Winner" numeric={m.avgWin} format={moneySigned} tone="win" />
        <StatCard label="Avg Loser" numeric={m.avgLoss} format={moneySigned} tone="loss" />
      </Group>

      <Group title="Streaks & Days">
        <StatCard
          label="Current Streak"
          value={m.streak.count > 0 ? `${m.streak.count} ${m.streak.type}${m.streak.count > 1 ? "s" : ""}` : "—"}
          tone={m.streak.type === "Win" ? "win" : m.streak.type === "Loss" ? "loss" : "default"}
        />
        <StatCard label="Longest Win Streak" value={m.longestWin || "—"} tone="win" />
        <StatCard label="Longest Loss Streak" value={m.longestLoss || "—"} tone="loss" />
        <StatCard label="Profitable Days" value={m.profitableDays} />
        <StatCard label="Best Day" value={m.best ? moneySigned(m.best.pnl) : "—"} sub={m.best?.date} tone="win" />
        <StatCard label="Worst Day" value={m.worst ? moneySigned(m.worst.pnl) : "—"} sub={m.worst?.date} tone={m.worst && m.worst.pnl < 0 ? "loss" : "default"} />
      </Group>

      <Group title="Edge & Discipline">
        <StatCard label="Avg RR" value={m.avgR ? `${m.avgR.toFixed(2)}R` : "—"} />
        <StatCard label="Avg Holding" value={m.holding ? `${Math.round(m.holding)} min` : "—"} />
        <StatCard label="Yearly P&L" numeric={m.yearly} format={moneySigned} tone={m.yearly > 0 ? "win" : m.yearly < 0 ? "loss" : "default"} />
        <StatCard
          label="Execution Score"
          value={m.execScore !== null ? Math.round(m.execScore) : "—"}
          tone={m.execScore >= 70 ? "win" : m.execScore !== null && m.execScore < 40 ? "loss" : "default"}
        />
        <StatCard
          label="Psychology Score"
          value={m.psychScore !== null ? Math.round(m.psychScore) : "—"}
          tone={m.psychScore >= 70 ? "win" : m.psychScore !== null && m.psychScore < 40 ? "loss" : "default"}
        />
        <StatCard
          label="Discipline Score"
          value={m.discScore !== null ? `${Math.round(m.discScore)}%` : "—"}
          tone={m.discScore >= 70 ? "win" : m.discScore !== null && m.discScore < 40 ? "loss" : "default"}
        />
      </Group>

      <div className="glass p-4">
        <h2 className="mb-2 text-sm font-semibold text-ink-dim">Equity Curve</h2>
        <EquityCurve data={equity} startingBalance={settings.startingBalance} />
      </div>

      <div className="glass p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-dim">Last 30 Days</h2>
        <CalendarHeatmapStrip days={heatmap} />
      </div>

      <div className="glass p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-dim">Last 10 Trades</h2>
          <Link to="/journal" className="text-xs font-medium text-accent hover:underline">
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState message="No trades yet — log your first trade." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-ink-mute">
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Scenario</th>
                  <th className="py-2 pr-3 font-medium">Direction</th>
                  <th className="py-2 pr-3 font-medium">Entry</th>
                  <th className="py-2 pr-3 font-medium">Result</th>
                  <th className="py-2 pr-3 text-right font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id} className="border-b border-border/40 transition-colors last:border-0 hover:bg-white/3">
                    <td className="py-2 pr-3 text-ink-dim">{t.date}</td>
                    <td className="py-2 pr-3">{t.scenario || "—"}</td>
                    <td className="py-2 pr-3">{t.direction || "—"}</td>
                    <td className="py-2 pr-3">{t.entryLevel || "—"}</td>
                    <td className="py-2 pr-3">
                      <ResultBadge result={t.result} />
                    </td>
                    <td
                      className={`py-2 pr-3 text-right font-medium tabular-nums ${
                        t.pnl > 0 ? "text-win" : t.pnl < 0 ? "text-loss" : "text-ink-dim"
                      }`}
                    >
                      {t.pnl > 0 ? "+" : ""}
                      {Number(t.pnl || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
