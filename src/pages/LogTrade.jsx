import { useMemo, useState } from "react";
import { useJournal } from "../context/JournalContext";
import { useDraft } from "../hooks/useDraft";
import { deleteImages } from "../data/imageStore";
import ToggleGroup from "../components/ToggleGroup";
import MultiToggleGroup from "../components/MultiToggleGroup";
import Section from "../components/Section";
import RatingBar from "../components/RatingBar";
import ImageDropzone from "../components/ImageDropzone";
import ImageGallery from "../components/ImageGallery";
import RichTextEditor from "../components/RichTextEditor";
import TagInput from "../components/TagInput";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  SCENARIOS,
  SESSION_LEVELS,
  FIRST_TAKEN_OPTIONS,
  BIAS_OPTIONS,
  DIRECTIONS,
  FIB_TYPES,
  ENTRY_LEVELS,
  RESULTS,
  MISTAKE_TAGS,
  EMOTIONS,
  TRADING_SESSIONS,
  MARKET_CONDITIONS,
  VOLATILITY_LEVELS,
  SETUP_QUALITIES,
  CHECKLIST_ITEMS,
  PSYCH_PRE_METRICS,
  YES_NO,
} from "../data/constants";

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const makeEmptyForm = (currentBalance, contracts) => () => ({
  date: todayISO(),
  time: nowHHMM(),
  balanceBefore: currentBalance,
  scenario: "",
  levels: { ash: false, asl: false, loh: false, lol: false },
  firstTaken: "",
  biasCorrect: "",
  // Trade details
  direction: "",
  fibType: "",
  entryLevel: "",
  instrument: "MNQ",
  contracts: contracts,
  riskPercent: "",
  riskDollars: "",
  entryPrice: "",
  exitPrice: "",
  stopPrice: "",
  tpPrice: "",
  expectedRR: "",
  commissions: "",
  slippage: "",
  holdingTime: "",
  session: "",
  marketCondition: "",
  volatility: "",
  confidenceRating: 0,
  executionRating: 0,
  setupQuality: "",
  result: "",
  pnl: "",
  rMultiple: "",
  // Screenshots (IndexedDB ids)
  screenshots: [],
  // Checklist
  checklist: {},
  // Psychology — pre
  psychPre: {},
  sleepHours: "",
  exercise: "",
  caffeine: "",
  distractions: "",
  // Psychology — post
  followedPlan: "",
  respectedRisk: "",
  wouldTakeAgain: "",
  biggestMistake: "",
  biggestSuccess: "",
  lessonsLearned: "",
  emotionAfter: 0,
  summary: "",
  // Journal
  why: "",
  notesHtml: "",
  mistakes: [],
  tags: [],
  emotion: 0,
});

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-ink-dim">{label}</span>
      {children}
      {hint && <span className="mt-0.5 block text-[11px] text-ink-mute">{hint}</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-border bg-card2/60 px-3 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent/60";

export default function LogTrade() {
  const { currentBalance, settings, addTrade, showToast } = useJournal();
  const empty = useMemo(
    () => makeEmptyForm(currentBalance, settings.contracts),
    // Intentionally frozen at mount so a restored draft isn't disturbed
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const { form, setForm, clear, wasRestored } = useDraft(empty);
  const [error, setError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const setNum = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleLevel = (key) => setForm((f) => ({ ...f, levels: { ...f.levels, [key]: !f.levels[key] } }));

  const toggleMistake = (tag) =>
    setForm((f) => ({
      ...f,
      mistakes: f.mistakes.includes(tag) ? f.mistakes.filter((m) => m !== tag) : [...f.mistakes, tag],
    }));

  const toggleChecklist = (key) =>
    setForm((f) => ({ ...f, checklist: { ...f.checklist, [key]: !f.checklist[key] } }));

  const setPsych = (key) => (value) =>
    setForm((f) => ({ ...f, psychPre: { ...f.psychPre, [key]: value } }));

  const handleResult = (result) => {
    const contracts = Number(form.contracts) || Number(settings.contracts) || 5;
    setForm((f) => ({
      ...f,
      result,
      pnl: result === "Win" ? 100 * contracts : result === "Loss" ? -25 * contracts : f.pnl,
      rMultiple: result === "Win" ? 4 : result === "Loss" ? -1 : f.rMultiple,
    }));
  };

  const checklistDone = CHECKLIST_ITEMS.filter((c) => form.checklist?.[c.key]).length;

  // Auto-computed expected RR from prices when available
  const autoRR = useMemo(() => {
    const e = Number(form.entryPrice);
    const s = Number(form.stopPrice);
    const t = Number(form.tpPrice);
    if (!e || !s || !t || e === s) return null;
    return Math.abs(t - e) / Math.abs(e - s);
  }, [form.entryPrice, form.stopPrice, form.tpPrice]);

  const handleSave = () => {
    if (!form.date || !form.result) {
      setError("Date and Result are required before saving.");
      return;
    }
    setError("");
    addTrade({
      ...form,
      balanceBefore: Number(form.balanceBefore) || 0,
      contracts: Number(form.contracts) || 0,
      riskPercent: Number(form.riskPercent) || 0,
      riskDollars: Number(form.riskDollars) || 0,
      entryPrice: Number(form.entryPrice) || 0,
      exitPrice: Number(form.exitPrice) || 0,
      stopPrice: Number(form.stopPrice) || 0,
      tpPrice: Number(form.tpPrice) || 0,
      expectedRR: Number(form.expectedRR) || (autoRR ? Number(autoRR.toFixed(2)) : 0),
      commissions: Number(form.commissions) || 0,
      slippage: Number(form.slippage) || 0,
      holdingTime: Number(form.holdingTime) || 0,
      sleepHours: Number(form.sleepHours) || 0,
      pnl: Number(form.pnl) || 0,
      rMultiple: Number(form.rMultiple) || 0,
      emotion: Number(form.emotion) || 0,
      emotionAfter: Number(form.emotionAfter) || 0,
    });
    clear();
  };

  const handleDiscard = async () => {
    setDiscardOpen(false);
    if (form.screenshots?.length) await deleteImages(form.screenshots);
    clear();
    setError("");
    showToast("Draft discarded", "accent");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-ink">Log Trade</h1>
        <div className="flex items-center gap-3">
          {wasRestored && (
            <span className="fade-in rounded-full bg-accent/12 px-3 py-1 text-xs font-medium text-accent">
              Draft restored — autosaving ✓
            </span>
          )}
          {!wasRestored && (
            <span className="text-xs text-ink-mute">Autosaves as you type</span>
          )}
        </div>
      </div>

      <Section title="Session Context">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Date">
            <input type="date" className={inputClass} value={form.date} onChange={(e) => set("date")(e.target.value)} />
          </Field>
          <Field label="Time (UK)">
            <input type="time" className={inputClass} value={form.time} onChange={(e) => set("time")(e.target.value)} />
          </Field>
          <Field label="Balance Before">
            <input type="number" step="0.01" className={inputClass} value={form.balanceBefore} onChange={setNum("balanceBefore")} />
          </Field>
        </div>
      </Section>

      <Section title="Daily Scenario">
        <ToggleGroup options={SCENARIOS} value={form.scenario} onChange={set("scenario")} />
      </Section>

      <Section title="Session Levels">
        <div className="space-y-4">
          <Field label="Levels taken">
            <MultiToggleGroup
              options={SESSION_LEVELS}
              selected={Object.keys(form.levels).filter((k) => form.levels[k])}
              onToggle={toggleLevel}
            />
          </Field>
          <Field label="Which level taken first">
            <ToggleGroup options={FIRST_TAKEN_OPTIONS} value={form.firstTaken} onChange={set("firstTaken")} />
          </Field>
          <Field label="Bias correct?">
            <ToggleGroup options={BIAS_OPTIONS} value={form.biasCorrect} onChange={set("biasCorrect")} />
          </Field>
        </div>
      </Section>

      <Section title="Pre-Trade Checklist" badge={`${checklistDone}/${CHECKLIST_ITEMS.length}`}>
        <MultiToggleGroup
          options={CHECKLIST_ITEMS}
          selected={CHECKLIST_ITEMS.filter((c) => form.checklist?.[c.key]).map((c) => c.key)}
          onToggle={toggleChecklist}
          activeClass="bg-win/20 border-win text-win chip-on"
        />
      </Section>

      <Section title="Psychology — Before the Trade">
        <div className="space-y-2.5">
          {PSYCH_PRE_METRICS.map((m) => (
            <RatingBar
              key={m.key}
              label={m.label}
              inverted={m.inverted}
              value={form.psychPre?.[m.key] || 0}
              onChange={setPsych(m.key)}
            />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Sleep hours">
            <input type="number" step="0.5" min="0" className={inputClass} value={form.sleepHours} onChange={setNum("sleepHours")} />
          </Field>
          <Field label="Exercised today?">
            <ToggleGroup options={YES_NO} value={form.exercise} onChange={set("exercise")} />
          </Field>
          <Field label="Caffeine?">
            <ToggleGroup options={YES_NO} value={form.caffeine} onChange={set("caffeine")} />
          </Field>
          <Field label="Distractions?">
            <ToggleGroup options={YES_NO} value={form.distractions} onChange={set("distractions")} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Overall emotional state">
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((e) => (
                <button
                  key={e.value}
                  type="button"
                  aria-pressed={form.emotion === e.value}
                  onClick={() => set("emotion")(form.emotion === e.value ? 0 : e.value)}
                  className={`btn flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium ${
                    form.emotion === e.value
                      ? "border-accent bg-accent/20 text-accent chip-on"
                      : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
                  }`}
                >
                  <span className="text-base">{e.emoji}</span> {e.label}
                </button>
              ))}
            </div>
          </Field>
        </div>
      </Section>

      <Section title="Trade Details">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Instrument">
              <input type="text" className={inputClass} value={form.instrument} onChange={(e) => set("instrument")(e.target.value)} />
            </Field>
            <Field label="Contracts">
              <input type="number" min="1" className={inputClass} value={form.contracts} onChange={setNum("contracts")} />
            </Field>
            <Field label="Setup quality">
              <ToggleGroup options={SETUP_QUALITIES} value={form.setupQuality} onChange={set("setupQuality")} />
            </Field>
          </div>

          <Field label="Direction">
            <ToggleGroup options={DIRECTIONS} value={form.direction} onChange={set("direction")} />
          </Field>
          <Field label="Fib type">
            <ToggleGroup options={FIB_TYPES} value={form.fibType} onChange={set("fibType")} />
          </Field>
          <Field label="Entry level">
            <ToggleGroup options={ENTRY_LEVELS} value={form.entryLevel} onChange={set("entryLevel")} />
          </Field>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Entry price">
              <input type="number" step="0.01" className={inputClass} value={form.entryPrice} onChange={setNum("entryPrice")} />
            </Field>
            <Field label="Exit price">
              <input type="number" step="0.01" className={inputClass} value={form.exitPrice} onChange={setNum("exitPrice")} />
            </Field>
            <Field label="Stop loss">
              <input type="number" step="0.01" className={inputClass} value={form.stopPrice} onChange={setNum("stopPrice")} />
            </Field>
            <Field label="Target">
              <input type="number" step="0.01" className={inputClass} value={form.tpPrice} onChange={setNum("tpPrice")} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Risk %">
              <input type="number" step="0.01" className={inputClass} value={form.riskPercent} onChange={setNum("riskPercent")} />
            </Field>
            <Field label="Risk $">
              <input type="number" step="0.01" className={inputClass} value={form.riskDollars} onChange={setNum("riskDollars")} />
            </Field>
            <Field label="Expected RR" hint={autoRR ? `Auto from prices: ${autoRR.toFixed(2)}` : undefined}>
              <input
                type="number"
                step="0.1"
                className={inputClass}
                placeholder={autoRR ? autoRR.toFixed(2) : ""}
                value={form.expectedRR}
                onChange={setNum("expectedRR")}
              />
            </Field>
            <Field label="Holding time (min)">
              <input type="number" min="0" className={inputClass} value={form.holdingTime} onChange={setNum("holdingTime")} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
            <Field label="Commissions ($)">
              <input type="number" step="0.01" className={inputClass} value={form.commissions} onChange={setNum("commissions")} />
            </Field>
            <Field label="Slippage (ticks)">
              <input type="number" step="1" className={inputClass} value={form.slippage} onChange={setNum("slippage")} />
            </Field>
          </div>

          <Field label="Trading session">
            <ToggleGroup options={TRADING_SESSIONS} value={form.session} onChange={set("session")} />
          </Field>
          <Field label="Market condition">
            <ToggleGroup options={MARKET_CONDITIONS} value={form.marketCondition} onChange={set("marketCondition")} />
          </Field>
          <Field label="Volatility">
            <ToggleGroup options={VOLATILITY_LEVELS} value={form.volatility} onChange={set("volatility")} />
          </Field>

          <div className="space-y-2.5">
            <RatingBar label="Confidence" value={form.confidenceRating} onChange={set("confidenceRating")} />
            <RatingBar label="Execution" value={form.executionRating} onChange={set("executionRating")} />
          </div>

          <Field label="Result">
            <ToggleGroup options={RESULTS} value={form.result} onChange={handleResult} colorize />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="P&L ($)">
              <input type="number" step="0.01" className={inputClass} value={form.pnl} onChange={setNum("pnl")} />
            </Field>
            <Field label="Achieved R multiple">
              <input type="number" step="0.1" className={inputClass} value={form.rMultiple} onChange={setNum("rMultiple")} />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Screenshots" badge={form.screenshots?.length || null}>
        <div className="space-y-3">
          <ImageDropzone onAdd={(id) => setForm((f) => ({ ...f, screenshots: [...(f.screenshots || []), id] }))} />
          <ImageGallery
            ids={form.screenshots}
            onRemove={async (id) => {
              setForm((f) => ({ ...f, screenshots: (f.screenshots || []).filter((s) => s !== id) }));
              await deleteImages([id]);
            }}
          />
        </div>
      </Section>

      <Section title="Psychology — After the Trade">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Followed my plan?">
            <ToggleGroup options={YES_NO} value={form.followedPlan} onChange={set("followedPlan")} />
          </Field>
          <Field label="Respected my risk?">
            <ToggleGroup options={YES_NO} value={form.respectedRisk} onChange={set("respectedRisk")} />
          </Field>
          <Field label="Would take it again?">
            <ToggleGroup options={YES_NO} value={form.wouldTakeAgain} onChange={set("wouldTakeAgain")} />
          </Field>
        </div>
        <div className="mt-4 space-y-4">
          <Field label="Biggest mistake">
            <input type="text" className={inputClass} value={form.biggestMistake} onChange={(e) => set("biggestMistake")(e.target.value)} />
          </Field>
          <Field label="Biggest success">
            <input type="text" className={inputClass} value={form.biggestSuccess} onChange={(e) => set("biggestSuccess")(e.target.value)} />
          </Field>
          <Field label="Lessons learned">
            <textarea rows={2} className={inputClass} value={form.lessonsLearned} onChange={(e) => set("lessonsLearned")(e.target.value)} />
          </Field>
          <Field label="One-sentence summary">
            <input type="text" className={inputClass} value={form.summary} onChange={(e) => set("summary")(e.target.value)} placeholder="This trade in one sentence…" />
          </Field>
          <Field label="Emotional response after the trade">
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((e) => (
                <button
                  key={e.value}
                  type="button"
                  aria-pressed={form.emotionAfter === e.value}
                  onClick={() => set("emotionAfter")(form.emotionAfter === e.value ? 0 : e.value)}
                  className={`btn flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium ${
                    form.emotionAfter === e.value
                      ? "border-accent bg-accent/20 text-accent chip-on"
                      : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
                  }`}
                >
                  <span className="text-base">{e.emoji}</span> {e.label}
                </button>
              ))}
            </div>
          </Field>
        </div>
      </Section>

      <Section title="Journal & Notes">
        <div className="space-y-4">
          <Field label="Why I took this trade">
            <textarea rows={3} className={inputClass} value={form.why} onChange={(e) => set("why")(e.target.value)} />
          </Field>
          <Field label="Notes">
            <RichTextEditor
              value={form.notesHtml}
              onChange={set("notesHtml")}
              placeholder="Rich notes — bullets, bold, highlights…"
            />
          </Field>
        </div>
      </Section>

      <Section title="Mistake Tags" badge={form.mistakes.length || null}>
        <MultiToggleGroup
          options={MISTAKE_TAGS}
          selected={form.mistakes}
          onToggle={toggleMistake}
          activeClass="bg-loss/20 border-loss text-loss chip-on"
        />
      </Section>

      <Section title="Tags" badge={form.tags?.length || null}>
        <TagInput selected={form.tags || []} onChange={set("tags")} />
      </Section>

      {error && (
        <div className="rise-in rounded-xl border border-loss/40 bg-loss/10 px-3 py-2 text-sm text-loss" role="alert">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="btn btn-accent rounded-xl border border-accent bg-accent/20 px-6 py-2.5 text-sm font-semibold text-accent hover:bg-accent/30"
        >
          Save Trade
        </button>
        <button
          type="button"
          onClick={() => setDiscardOpen(true)}
          className="btn rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-ink-dim hover:border-loss/50 hover:text-loss"
        >
          Discard Draft
        </button>
      </div>

      <ConfirmDialog
        open={discardOpen}
        title="Discard this draft?"
        message="Everything entered in this form, including uploaded screenshots, will be removed."
        confirmLabel="Discard"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={handleDiscard}
      />
    </div>
  );
}
