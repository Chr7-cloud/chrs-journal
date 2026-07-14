import { DAYS_OF_WEEK, WIN_RESULTS, LOSS_RESULTS, NEUTRAL_RESULTS, CHECKLIST_ITEMS, PSYCH_PRE_METRICS } from "../data/constants";

export function isWinResult(r) {
  return WIN_RESULTS.includes(r);
}
export function isLossResult(r) {
  return LOSS_RESULTS.includes(r);
}
export function isNeutralResult(r) {
  return NEUTRAL_RESULTS.includes(r);
}
/** A trade that was actually taken and counts toward win rate. */
export function isCountedTrade(t) {
  return isWinResult(t.result) || isLossResult(t.result) || isNeutralResult(t.result);
}
/** Only decisive outcomes (win/loss families) for win-rate math. */
export function isDecisiveTrade(t) {
  return isWinResult(t.result) || isLossResult(t.result);
}

export function totalPnl(trades) {
  return trades.reduce((sum, t) => sum + (Number(t.pnl) || 0), 0);
}

export function winRate(trades) {
  const decisive = trades.filter(isDecisiveTrade);
  if (decisive.length === 0) return 0;
  const wins = decisive.filter((t) => isWinResult(t.result)).length;
  return (wins / decisive.length) * 100;
}

export function profitFactor(trades) {
  const grossWin = trades.reduce((s, t) => s + Math.max(0, Number(t.pnl) || 0), 0);
  const grossLoss = Math.abs(trades.reduce((s, t) => s + Math.min(0, Number(t.pnl) || 0), 0));
  if (grossLoss === 0) return grossWin > 0 ? Infinity : 0;
  return grossWin / grossLoss;
}

export function avgWinner(trades) {
  const winners = trades.filter((t) => isWinResult(t.result) && Number(t.pnl) > 0);
  if (winners.length === 0) return 0;
  return totalPnl(winners) / winners.length;
}

export function avgLoser(trades) {
  const losers = trades.filter((t) => isLossResult(t.result) && Number(t.pnl) < 0);
  if (losers.length === 0) return 0;
  return totalPnl(losers) / losers.length;
}

export function avgRR(trades) {
  const withR = trades.filter((t) => isDecisiveTrade(t) && Number.isFinite(Number(t.rMultiple)) && Number(t.rMultiple) !== 0);
  if (withR.length === 0) return 0;
  return withR.reduce((s, t) => s + Number(t.rMultiple), 0) / withR.length;
}

export function expectancy(trades) {
  const decisive = trades.filter(isDecisiveTrade);
  if (decisive.length === 0) return 0;
  return totalPnl(decisive) / decisive.length;
}

export function currentStreak(trades) {
  const decisive = [...trades].filter(isDecisiveTrade).sort((a, b) => b.id - a.id);
  if (decisive.length === 0) return { type: null, count: 0 };
  const firstKind = isWinResult(decisive[0].result) ? "Win" : "Loss";
  let count = 0;
  for (const t of decisive) {
    const kind = isWinResult(t.result) ? "Win" : "Loss";
    if (kind === firstKind) count++;
    else break;
  }
  return { type: firstKind, count };
}

export function longestStreaks(trades) {
  const decisive = [...trades].filter(isDecisiveTrade).sort((a, b) => a.id - b.id);
  let bestWin = 0;
  let bestLoss = 0;
  let run = 0;
  let kind = null;
  for (const t of decisive) {
    const k = isWinResult(t.result) ? "W" : "L";
    if (k === kind) run++;
    else {
      kind = k;
      run = 1;
    }
    if (k === "W") bestWin = Math.max(bestWin, run);
    else bestLoss = Math.max(bestLoss, run);
  }
  return { win: bestWin, loss: bestLoss };
}

export function groupByDate(trades) {
  const map = {};
  for (const t of trades) {
    if (!map[t.date]) map[t.date] = [];
    map[t.date].push(t);
  }
  return map;
}

export function profitableDaysCount(trades) {
  const byDay = groupByDate(trades);
  let count = 0;
  for (const date in byDay) {
    if (totalPnl(byDay[date]) > 0) count++;
  }
  return count;
}

export function bestWorstDay(trades) {
  const byDay = groupByDate(trades);
  let best = null;
  let worst = null;
  for (const [date, list] of Object.entries(byDay)) {
    const pnl = totalPnl(list);
    if (best === null || pnl > best.pnl) best = { date, pnl };
    if (worst === null || pnl < worst.pnl) worst = { date, pnl };
  }
  return { best, worst };
}

export function periodPnl(trades, period) {
  const now = new Date();
  let cutoff;
  if (period === "week") {
    const day = (now.getDay() + 6) % 7;
    cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
  } else if (period === "month") {
    cutoff = new Date(now.getFullYear(), now.getMonth(), 1);
  } else {
    cutoff = new Date(now.getFullYear(), 0, 1);
  }
  const iso = toISO(cutoff);
  return totalPnl(trades.filter((t) => t.date >= iso));
}

export function equityCurveData(trades, startingBalance) {
  const sorted = [...trades].sort((a, b) => {
    const d = (a.date || "").localeCompare(b.date || "");
    if (d !== 0) return d;
    return a.id - b.id;
  });
  let balance = startingBalance;
  const points = [{ label: "Start", balance }];
  for (const t of sorted) {
    balance += Number(t.pnl) || 0;
    points.push({ label: t.date, balance });
  }
  return points;
}

export function accountHighAndDrawdown(trades, startingBalance) {
  const curve = equityCurveData(trades, startingBalance);
  let high = startingBalance;
  let maxDD = 0;
  for (const p of curve) {
    high = Math.max(high, p.balance);
    maxDD = Math.max(maxDD, high - p.balance);
  }
  const current = curve[curve.length - 1].balance;
  return { high, drawdown: high - current, maxDrawdown: maxDD };
}

export function avgHoldingTime(trades) {
  const withTime = trades.filter((t) => Number(t.holdingTime) > 0);
  if (withTime.length === 0) return 0;
  return withTime.reduce((s, t) => s + Number(t.holdingTime), 0) / withTime.length;
}

/* ---------- Scores (0–100) ---------- */

export function executionScore(trades) {
  const rated = trades.filter((t) => Number(t.executionRating) > 0);
  if (rated.length === 0) return null;
  return (rated.reduce((s, t) => s + Number(t.executionRating), 0) / rated.length) * 10;
}

export function psychScoreForTrade(t) {
  const pre = t.psychPre || {};
  const vals = [];
  for (const m of PSYCH_PRE_METRICS) {
    const v = Number(pre[m.key]);
    if (v > 0) vals.push(m.inverted ? 11 - v : v);
  }
  if (vals.length === 0) return null;
  return (vals.reduce((a, b) => a + b, 0) / vals.length) * 10;
}

export function psychologyScore(trades) {
  const scores = trades.map(psychScoreForTrade).filter((s) => s !== null);
  if (scores.length === 0) return null;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export function disciplineScoreForTrade(t) {
  const parts = [];
  if (t.checklist && Object.keys(t.checklist).length > 0) {
    const done = CHECKLIST_ITEMS.filter((c) => t.checklist[c.key]).length;
    parts.push((done / CHECKLIST_ITEMS.length) * 100);
  }
  if (t.followedPlan) parts.push(t.followedPlan === "Yes" ? 100 : 0);
  if (t.respectedRisk) parts.push(t.respectedRisk === "Yes" ? 100 : 0);
  if (parts.length === 0) return null;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

export function disciplineScore(trades) {
  const scores = trades.map(disciplineScoreForTrade).filter((s) => s !== null);
  if (scores.length === 0) return null;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

/* ---------- Heatmaps & calendars ---------- */

export function last30DaysHeatmap(trades) {
  const byDay = groupByDate(trades);
  const days = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = toISO(d);
    const dayTrades = byDay[iso] || [];
    const counted = dayTrades.filter(isCountedTrade);
    const pnl = totalPnl(dayTrades);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    let status = "empty";
    if (counted.length > 0) status = pnl > 0 ? "win" : pnl < 0 ? "loss" : "flat";
    else if (dayTrades.length > 0) status = "notrade";
    else if (isWeekend) status = "weekend";
    days.push({ date: iso, pnl, status });
  }
  return days;
}

export function yearHeatmap(trades, weeks = 26) {
  const byDay = groupByDate(trades);
  const now = new Date();
  const out = [];
  const totalDays = weeks * 7;
  // Align so columns are weeks ending today
  const end = new Date(now);
  const start = new Date(end);
  start.setDate(end.getDate() - totalDays + 1);
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = toISO(d);
    const dayTrades = byDay[iso] || [];
    const pnl = totalPnl(dayTrades);
    out.push({ date: iso, pnl, count: dayTrades.length, dow: (d.getDay() + 6) % 7 });
  }
  return out;
}

export function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/* ---------- Breakdowns ---------- */

function breakdownBy(trades, keyFn, categories) {
  return categories.map((cat) => {
    const subset = trades.filter((t) => keyFn(t) === cat);
    const decisive = subset.filter(isDecisiveTrade);
    return {
      category: cat,
      trades: subset.length,
      winRate: winRate(subset),
      pnl: totalPnl(subset),
      count: decisive.length,
    };
  });
}

export function byScenario(trades, scenarios) {
  return breakdownBy(trades, (t) => t.scenario, scenarios);
}
export function byEntryLevel(trades, levels) {
  return breakdownBy(trades, (t) => t.entryLevel, levels);
}
export function byFibType(trades, types) {
  return breakdownBy(trades, (t) => t.fibType, types);
}
export function byDirection(trades, directions) {
  return breakdownBy(trades, (t) => t.direction, directions);
}
export function bySession(trades, sessions) {
  return breakdownBy(trades, (t) => t.session, sessions);
}
export function bySetupQuality(trades, qualities) {
  return breakdownBy(trades, (t) => t.setupQuality, qualities);
}

export function mistakeFrequency(trades) {
  const counts = {};
  for (const t of trades) {
    for (const m of t.mistakes || []) {
      counts[m] = (counts[m] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .map(([mistake, count]) => ({ mistake, count }))
    .sort((a, b) => b.count - a.count);
}

export function dayOfWeekWinRates(trades) {
  const buckets = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };
  for (const t of trades) {
    if (!isDecisiveTrade(t)) continue;
    const d = new Date(t.date + "T00:00:00");
    const dow = DAYS_OF_WEEK[(d.getDay() + 6) % 7];
    if (buckets[dow]) buckets[dow].push(t);
  }
  return Object.entries(buckets).map(([day, list]) => ({
    day,
    winRate: winRate(list),
    trades: list.length,
    pnl: totalPnl(list),
  }));
}

export function avgEmotionByResult(trades) {
  const wins = trades.filter((t) => isWinResult(t.result) && t.emotion);
  const losses = trades.filter((t) => isLossResult(t.result) && t.emotion);
  const avg = (list) => (list.length === 0 ? null : list.reduce((s, t) => s + Number(t.emotion), 0) / list.length);
  return { win: avg(wins), loss: avg(losses) };
}

/* ---------- Chart series ---------- */

export function rollingWinRate(trades, window = 10) {
  const decisive = [...trades].filter(isDecisiveTrade).sort((a, b) => a.id - b.id);
  const out = [];
  for (let i = 0; i < decisive.length; i++) {
    const slice = decisive.slice(Math.max(0, i - window + 1), i + 1);
    const wins = slice.filter((t) => isWinResult(t.result)).length;
    out.push({ n: i + 1, date: decisive[i].date, rate: (wins / slice.length) * 100 });
  }
  return out;
}

export function monthlyPerformance(trades) {
  const map = {};
  for (const t of trades) {
    if (!t.date) continue;
    const key = t.date.slice(0, 7);
    map[key] = (map[key] || 0) + (Number(t.pnl) || 0);
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, pnl]) => ({ month, pnl }));
}

export function confidenceTrend(trades) {
  return [...trades]
    .filter((t) => Number(t.psychPre?.confidence) > 0)
    .sort((a, b) => a.id - b.id)
    .map((t, i) => ({ n: i + 1, date: t.date, confidence: Number(t.psychPre.confidence) }));
}

export function psychologyTrend(trades) {
  return [...trades]
    .map((t) => ({ t, score: psychScoreForTrade(t) }))
    .filter((x) => x.score !== null)
    .sort((a, b) => a.t.id - b.t.id)
    .map((x, i) => ({ n: i + 1, date: x.t.date, score: Math.round(x.score) }));
}

export function rDistribution(trades) {
  const buckets = {};
  for (const t of trades) {
    if (!isDecisiveTrade(t)) continue;
    const r = Number(t.rMultiple);
    if (!Number.isFinite(r)) continue;
    const bucket = Math.round(r);
    buckets[bucket] = (buckets[bucket] || 0) + 1;
  }
  return Object.entries(buckets)
    .map(([r, count]) => ({ r: Number(r), count }))
    .sort((a, b) => a.r - b.r);
}
