import { exportImages, importImages } from "../data/imageStore";

const COLUMNS = [
  ["date", "Date"],
  ["time", "Time"],
  ["instrument", "Instrument"],
  ["balanceBefore", "Balance Before"],
  ["scenario", "Scenario"],
  ["levelsTaken", "Levels Taken"],
  ["firstTaken", "First Taken"],
  ["biasCorrect", "Bias Correct"],
  ["direction", "Direction"],
  ["fibType", "Fib Type"],
  ["entryLevel", "Entry Level"],
  ["contracts", "Contracts"],
  ["entryPrice", "Entry"],
  ["exitPrice", "Exit"],
  ["stopPrice", "Stop"],
  ["tpPrice", "Target"],
  ["riskPercent", "Risk %"],
  ["riskDollars", "Risk $"],
  ["expectedRR", "Expected RR"],
  ["rMultiple", "Achieved R"],
  ["commissions", "Commissions"],
  ["slippage", "Slippage"],
  ["holdingTime", "Holding (min)"],
  ["session", "Session"],
  ["marketCondition", "Market"],
  ["volatility", "Volatility"],
  ["setupQuality", "Setup Quality"],
  ["confidenceRating", "Confidence"],
  ["executionRating", "Execution"],
  ["result", "Result"],
  ["pnl", "P&L"],
  ["followedPlan", "Followed Plan"],
  ["respectedRisk", "Respected Risk"],
  ["wouldTakeAgain", "Would Take Again"],
  ["biggestMistake", "Biggest Mistake"],
  ["biggestSuccess", "Biggest Success"],
  ["lessonsLearned", "Lessons"],
  ["summary", "Summary"],
  ["why", "Why"],
  ["notesText", "Notes"],
  ["mistakesJoined", "Mistake Tags"],
  ["tagsJoined", "Tags"],
  ["emotion", "Emotion Before"],
  ["emotionAfter", "Emotion After"],
  ["sleepHours", "Sleep Hours"],
];

function flatten(t) {
  return {
    ...t,
    levelsTaken: Object.entries(t.levels || {})
      .filter(([, v]) => v)
      .map(([k]) => k.toUpperCase())
      .join(" "),
    notesText: (t.notesHtml || "").replace(/<[^>]+>/g, " ").trim(),
    mistakesJoined: (t.mistakes || []).join("; "),
    tagsJoined: (t.tags || []).join("; "),
    lessonsLearned: t.lessonsLearned || t.lesson || "",
  };
}

function download(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function stamp() {
  return new Date().toISOString().slice(0, 10);
}

function escapeCsv(value) {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function exportTradesCsv(trades) {
  const rows = trades.map(flatten);
  const lines = [
    COLUMNS.map(([, h]) => h).join(","),
    ...rows.map((r) => COLUMNS.map(([k]) => escapeCsv(r[k])).join(",")),
  ];
  // BOM so Excel opens UTF-8 correctly
  download(`chrs-journal-${stamp()}.csv`, new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8;" }));
}

export async function exportTradesExcel(trades) {
  const XLSX = await import("xlsx");
  const rows = trades.map(flatten).map((r) => {
    const out = {};
    for (const [k, h] of COLUMNS) out[h] = r[k] ?? "";
    return out;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Trades");
  XLSX.writeFile(wb, `chrs-journal-${stamp()}.xlsx`);
}

export async function exportTradesPdf(trades) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.text("Chr's Journal — Trade Export", 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleString()} · ${trades.length} trades`, 14, 22);

  const KEY_COLS = [
    ["date", "Date"],
    ["instrument", "Inst"],
    ["scenario", "Scenario"],
    ["direction", "Dir"],
    ["session", "Session"],
    ["setupQuality", "Setup"],
    ["result", "Result"],
    ["pnl", "P&L"],
    ["rMultiple", "R"],
    ["executionRating", "Exec"],
    ["summary", "Summary"],
  ];
  autoTable(doc, {
    startY: 28,
    head: [KEY_COLS.map(([, h]) => h)],
    body: trades.map(flatten).map((r) => KEY_COLS.map(([k]) => String(r[k] ?? ""))),
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    headStyles: { fillColor: [76, 46, 138] },
    alternateRowStyles: { fillColor: [245, 243, 250] },
  });
  doc.save(`chrs-journal-${stamp()}.pdf`);
}

export async function exportBackupJson(trades, settings, tags, { includeImages = true } = {}) {
  const allIds = trades.flatMap((t) => t.screenshots || []);
  const images = includeImages ? await exportImages(allIds) : {};
  const backup = {
    app: "chrs-journal",
    version: 2,
    exportedAt: new Date().toISOString(),
    settings,
    tags,
    trades,
    images,
  };
  download(
    `chrs-journal-backup-${stamp()}.json`,
    new Blob([JSON.stringify(backup)], { type: "application/json" })
  );
}

/** Parses a backup file and restores images. Returns {trades, settings, tags} or throws. */
export async function parseBackupFile(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!Array.isArray(data.trades)) throw new Error("Not a valid Chr's Journal backup: missing trades array.");
  if (data.images && typeof data.images === "object") {
    await importImages(data.images);
  }
  return { trades: data.trades, settings: data.settings, tags: data.tags };
}
