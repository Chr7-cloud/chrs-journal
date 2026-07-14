import { useRef, useState } from "react";
import { useJournal } from "../context/JournalContext";
import ToggleGroup from "../components/ToggleGroup";
import { ACCENT_COLORS } from "../data/constants";
import { exportTradesCsv, exportTradesExcel, exportTradesPdf, exportBackupJson, parseBackupFile } from "../utils/exporters";

const inputClass =
  "w-full max-w-xs rounded-lg border border-border bg-card2/60 px-3 py-1.5 text-sm text-ink outline-none transition-colors focus:border-accent/60";

function Panel({ title, children }) {
  return (
    <div className="glass space-y-4 p-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-accent">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-ink-dim">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-mute">{hint}</span>}
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings, resetAll, showToast, trades, tags, importData } = useJournal();
  const [confirmText, setConfirmText] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const fileRef = useRef(null);

  const handleClearAll = () => {
    if (confirmText !== "DELETE") return;
    resetAll();
    setConfirmOpen(false);
    setConfirmText("");
    showToast("All data cleared", "accent");
  };

  const runExport = async (kind, fn) => {
    setBusy(kind);
    try {
      await fn();
      showToast(`${kind} export ready ✓`);
    } catch (err) {
      console.error(err);
      showToast(`${kind} export failed`, "loss");
    } finally {
      setBusy("");
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    setBusy("Import");
    try {
      const data = await parseBackupFile(file);
      importData(data);
      showToast(`Backup restored — ${data.trades.length} trades ✓`);
    } catch (err) {
      console.error(err);
      showToast("Import failed — not a valid backup file", "loss");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold text-ink">Settings</h1>

      <Panel title="Account">
        <Field label="Starting Balance ($)">
          <input
            type="number"
            step="0.01"
            className={inputClass}
            value={settings.startingBalance}
            onChange={(e) => updateSettings({ startingBalance: Number(e.target.value) || 0 })}
          />
        </Field>
        <Field label="MNQ Contracts" hint="Affects auto-suggested P&L on the Log Trade page.">
          <input
            type="number"
            step="1"
            min="1"
            className={inputClass}
            value={settings.contracts}
            onChange={(e) => updateSettings({ contracts: Number(e.target.value) || 1 })}
          />
        </Field>
      </Panel>

      <Panel title="Appearance">
        <Field label="Accent color">
          <div className="flex flex-wrap gap-2">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={settings.accentColor === c.key}
                onClick={() => updateSettings({ accentColor: c.key })}
                className={`btn flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                  settings.accentColor === c.key
                    ? "border-accent bg-accent/15 text-ink chip-on"
                    : "border-border bg-card2/60 text-ink-dim hover:text-ink"
                }`}
              >
                <span className="h-3.5 w-3.5 rounded-full" style={{ background: c.value }} />
                {c.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Galaxy background intensity">
          <ToggleGroup
            options={["off", "low", "medium", "high"]}
            value={settings.galaxyIntensity}
            onChange={(v) => updateSettings({ galaxyIntensity: v || "medium" })}
          />
        </Field>
        <Field label="Particle effects">
          <ToggleGroup
            options={["On", "Off"]}
            value={settings.particlesEnabled ? "On" : "Off"}
            onChange={(v) => updateSettings({ particlesEnabled: v !== "Off" })}
          />
        </Field>
        <Field label="Animation intensity" hint="'Reduced' keeps transitions but stops ambient movement. 'Off' disables all animation.">
          <ToggleGroup
            options={["full", "reduced", "off"]}
            value={settings.animationLevel}
            onChange={(v) => updateSettings({ animationLevel: v || "full" })}
          />
        </Field>
        <Field label="Glow intensity">
          <ToggleGroup
            options={["low", "medium", "high"]}
            value={settings.glowIntensity}
            onChange={(v) => updateSettings({ glowIntensity: v || "medium" })}
          />
        </Field>
      </Panel>

      <Panel title="Export">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!!busy}
            onClick={() => runExport("CSV", () => exportTradesCsv(trades))}
            className="btn rounded-lg border border-border px-4 py-1.5 text-sm text-ink-dim hover:border-accent/50 hover:text-ink disabled:opacity-50"
          >
            CSV
          </button>
          <button
            type="button"
            disabled={!!busy}
            onClick={() => runExport("Excel", () => exportTradesExcel(trades))}
            className="btn rounded-lg border border-border px-4 py-1.5 text-sm text-ink-dim hover:border-accent/50 hover:text-ink disabled:opacity-50"
          >
            {busy === "Excel" ? "Preparing…" : "Excel (.xlsx)"}
          </button>
          <button
            type="button"
            disabled={!!busy}
            onClick={() => runExport("PDF", () => exportTradesPdf(trades))}
            className="btn rounded-lg border border-border px-4 py-1.5 text-sm text-ink-dim hover:border-accent/50 hover:text-ink disabled:opacity-50"
          >
            {busy === "PDF" ? "Preparing…" : "PDF"}
          </button>
          <button
            type="button"
            disabled={!!busy}
            onClick={() => runExport("Backup", () => exportBackupJson(trades, settings, tags))}
            className="btn btn-accent rounded-lg border border-accent bg-accent/15 px-4 py-1.5 text-sm font-medium text-accent hover:bg-accent/25 disabled:opacity-50"
          >
            {busy === "Backup" ? "Preparing…" : "Full Backup (JSON + screenshots)"}
          </button>
        </div>
      </Panel>

      <Panel title="Import">
        <Field label="Restore from backup" hint="Accepts a Chr's Journal JSON backup. Replaces current trades, tags and settings.">
          <button
            type="button"
            disabled={!!busy}
            onClick={() => fileRef.current?.click()}
            className="btn rounded-lg border border-border px-4 py-1.5 text-sm text-ink-dim hover:border-accent/50 hover:text-ink disabled:opacity-50"
          >
            {busy === "Import" ? "Restoring…" : "Choose backup file…"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              handleImport(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </Field>
      </Panel>

      <Panel title="Keyboard Shortcuts">
        <div className="grid grid-cols-1 gap-1.5 text-sm text-ink-dim sm:grid-cols-2">
          <span><kbd className="rounded bg-card2 px-1.5 py-0.5 text-xs">Alt+1…6</kbd> Switch pages</span>
          <span><kbd className="rounded bg-card2 px-1.5 py-0.5 text-xs">Ctrl+K</kbd> Search journal</span>
          <span><kbd className="rounded bg-card2 px-1.5 py-0.5 text-xs">Ctrl+V</kbd> Paste screenshot (Log Trade)</span>
          <span><kbd className="rounded bg-card2 px-1.5 py-0.5 text-xs">Esc</kbd> Close dialogs & viewer</span>
        </div>
      </Panel>

      <div className="glass border-loss/30 p-4">
        <h2 className="mb-1 text-sm font-semibold text-loss">Danger Zone</h2>
        <p className="mb-3 text-xs text-ink-dim">
          Permanently deletes every trade entry, screenshot, tag and resets settings to defaults. This cannot be undone.
        </p>
        {!confirmOpen ? (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn rounded-lg border border-loss/50 bg-loss/10 px-4 py-1.5 text-sm font-medium text-loss hover:bg-loss/20"
          >
            Clear All Data
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-ink-dim">
              Type <span className="font-semibold text-loss">DELETE</span> to confirm.
            </p>
            <input
              type="text"
              className={inputClass}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={confirmText !== "DELETE"}
                onClick={handleClearAll}
                className="btn rounded-lg border border-loss bg-loss/20 px-4 py-1.5 text-sm font-medium text-loss hover:bg-loss/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setConfirmText("");
                }}
                className="btn rounded-lg border border-border px-4 py-1.5 text-sm text-ink-dim hover:text-ink"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
