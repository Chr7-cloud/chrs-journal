import { useState } from "react";
import ResultBadge from "./ResultBadge";
import ConfirmDialog from "./ConfirmDialog";
import ImageGallery from "./ImageGallery";
import { EMOTIONS, SESSION_LEVELS, CHECKLIST_ITEMS, PSYCH_PRE_METRICS } from "../data/constants";
import { psychScoreForTrade, disciplineScoreForTrade } from "../utils/stats";
import { deleteImages } from "../data/imageStore";

const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Detail({ label, value }) {
  if (value === undefined || value === null || value === "" || value === 0) return null;
  return (
    <div>
      <div className="text-xs text-ink-mute">{label}</div>
      <div className="text-sm text-ink">{value}</div>
    </div>
  );
}

function TextBlock({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <div className="mb-1 text-xs font-medium uppercase tracking-wider text-ink-mute">{label}</div>
      <p className="whitespace-pre-wrap text-sm text-ink">{value}</p>
    </div>
  );
}

function ScorePill({ label, value, suffix = "" }) {
  if (value === null || value === undefined) return null;
  const tone = value >= 70 ? "text-win" : value >= 40 ? "text-gold" : "text-loss";
  return (
    <span className="rounded-full border border-border bg-card2/60 px-2.5 py-0.5 text-xs">
      <span className="text-ink-mute">{label} </span>
      <span className={`font-semibold tabular-nums ${tone}`}>
        {Math.round(value)}
        {suffix}
      </span>
    </span>
  );
}

export default function TradeCard({ trade, onDelete }) {
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const d = new Date(trade.date + "T00:00:00");
  const dayName = DOW[d.getDay()];
  const emotion = EMOTIONS.find((e) => e.value === Number(trade.emotion));
  const emotionAfter = EMOTIONS.find((e) => e.value === Number(trade.emotionAfter));
  const levelsTaken = SESSION_LEVELS.filter((l) => trade.levels?.[l.key]);
  const psychScore = psychScoreForTrade(trade);
  const discScore = disciplineScoreForTrade(trade);
  const checklistDone = trade.checklist ? CHECKLIST_ITEMS.filter((c) => trade.checklist[c.key]) : [];

  const handleDelete = async () => {
    if (trade.screenshots?.length) await deleteImages(trade.screenshots);
    onDelete(trade.id);
    setConfirmOpen(false);
  };

  return (
    <div className="glass glass-hover overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-ink">
            {trade.date} <span className="text-ink-mute">({dayName})</span>
          </span>
          {trade.instrument && <span className="text-xs font-semibold text-accent">{trade.instrument}</span>}
          <span className="text-xs text-ink-dim">{trade.scenario || "—"}</span>
          <span className="text-xs text-ink-dim">{trade.direction || "—"}</span>
          {trade.setupQuality && (
            <span className="rounded-md bg-accent/12 px-1.5 py-0.5 text-[10px] font-bold text-accent">{trade.setupQuality}</span>
          )}
          <ResultBadge result={trade.result} />
          {trade.screenshots?.length > 0 && (
            <span className="text-xs text-ink-mute">🖼️ {trade.screenshots.length}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`text-sm font-semibold tabular-nums ${
              trade.pnl > 0 ? "text-win" : trade.pnl < 0 ? "text-loss" : "text-ink-dim"
            }`}
          >
            {trade.pnl > 0 ? "+" : ""}
            {Number(trade.pnl || 0).toFixed(2)}
          </span>
          <span
            className={`text-ink-mute transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            style={{ transitionTimingFunction: "var(--ease-out-expo)" }}
          >
            ▾
          </span>
        </div>
      </button>

      {open && (
        <div className="fade-in border-t border-border/60 px-4 py-4">
          {trade.summary && <p className="mb-3 text-sm italic text-ink-dim">“{trade.summary}”</p>}

          <div className="mb-3 flex flex-wrap gap-2">
            <ScorePill label="Psych" value={psychScore} />
            <ScorePill label="Discipline" value={discScore} suffix="%" />
            {Number(trade.executionRating) > 0 && <ScorePill label="Execution" value={trade.executionRating * 10} />}
            {Number(trade.confidenceRating) > 0 && <ScorePill label="Confidence" value={trade.confidenceRating * 10} />}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Detail label="Time (UK)" value={trade.time} />
            <Detail label="Balance before" value={trade.balanceBefore ? `$${Number(trade.balanceBefore).toFixed(2)}` : null} />
            <Detail label="Levels taken" value={levelsTaken.length ? levelsTaken.map((l) => l.label).join(", ") : null} />
            <Detail label="First taken" value={trade.firstTaken} />
            <Detail label="Bias correct" value={trade.biasCorrect} />
            <Detail label="Fib type" value={trade.fibType} />
            <Detail label="Entry level" value={trade.entryLevel} />
            <Detail label="Contracts" value={trade.contracts} />
            <Detail label="Entry" value={trade.entryPrice} />
            <Detail label="Exit" value={trade.exitPrice} />
            <Detail label="Stop" value={trade.stopPrice} />
            <Detail label="Target" value={trade.tpPrice} />
            <Detail label="Risk %" value={trade.riskPercent ? `${trade.riskPercent}%` : null} />
            <Detail label="Risk $" value={trade.riskDollars ? `$${trade.riskDollars}` : null} />
            <Detail label="Expected RR" value={trade.expectedRR} />
            <Detail label="Achieved R" value={trade.rMultiple} />
            <Detail label="Commissions" value={trade.commissions ? `$${trade.commissions}` : null} />
            <Detail label="Slippage" value={trade.slippage ? `${trade.slippage} ticks` : null} />
            <Detail label="Holding time" value={trade.holdingTime ? `${trade.holdingTime} min` : null} />
            <Detail label="Session" value={trade.session} />
            <Detail label="Market" value={trade.marketCondition} />
            <Detail label="Volatility" value={trade.volatility} />
            <Detail label="Emotion before" value={emotion ? `${emotion.emoji} ${emotion.label}` : null} />
            <Detail label="Emotion after" value={emotionAfter ? `${emotionAfter.emoji} ${emotionAfter.label}` : null} />
            <Detail label="Sleep" value={trade.sleepHours ? `${trade.sleepHours}h` : null} />
            <Detail label="Followed plan" value={trade.followedPlan} />
            <Detail label="Respected risk" value={trade.respectedRisk} />
            <Detail label="Would take again" value={trade.wouldTakeAgain} />
          </div>

          {trade.psychPre && Object.keys(trade.psychPre).some((k) => trade.psychPre[k] > 0) && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-ink-mute">Pre-trade psychology</div>
              <div className="flex flex-wrap gap-1.5">
                {PSYCH_PRE_METRICS.filter((m) => trade.psychPre[m.key] > 0).map((m) => (
                  <span key={m.key} className="rounded-md border border-border bg-card2/60 px-2 py-0.5 text-xs text-ink-dim">
                    {m.label}: <span className="font-semibold text-ink">{trade.psychPre[m.key]}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {checklistDone.length > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-ink-mute">
                Checklist ({checklistDone.length}/{CHECKLIST_ITEMS.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {checklistDone.map((c) => (
                  <span key={c.key} className="rounded-md border border-win/30 bg-win/10 px-2 py-0.5 text-xs text-win">
                    ✓ {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {trade.screenshots?.length > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-ink-mute">Screenshots</div>
              <ImageGallery ids={trade.screenshots} />
            </div>
          )}

          <div className="mt-4 space-y-3">
            <TextBlock label="Why I took this trade" value={trade.why} />
            {trade.notesHtml && (
              <div>
                <div className="mb-1 text-xs font-medium uppercase tracking-wider text-ink-mute">Notes</div>
                <div className="rte-view text-sm text-ink" dangerouslySetInnerHTML={{ __html: trade.notesHtml }} />
              </div>
            )}
            <TextBlock label="Biggest mistake" value={trade.biggestMistake} />
            <TextBlock label="Biggest success" value={trade.biggestSuccess} />
            <TextBlock label="Lessons learned" value={trade.lessonsLearned || trade.lesson} />
            <TextBlock label="What I did well" value={trade.whatWentWell} />
          </div>

          {(trade.mistakes?.length > 0 || trade.tags?.length > 0) && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(trade.tags || []).map((t) => (
                <span key={t} className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
                  {t}
                </span>
              ))}
              {(trade.mistakes || []).map((m) => (
                <span key={m} className="rounded-full border border-loss/40 bg-loss/10 px-2.5 py-0.5 text-xs text-loss">
                  {m}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="btn rounded-lg border border-loss/40 px-3 py-1.5 text-xs font-medium text-loss hover:bg-loss/10"
            >
              Delete Entry
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this trade?"
        message="This will permanently remove this trade entry and its screenshots. This cannot be undone."
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
