const RESULT_ACTIVE = {
  Win: "bg-win/20 border-win text-win",
  "Partial Win": "bg-win/15 border-win/70 text-win",
  "Break Even": "bg-gold/20 border-gold text-gold",
  Scratch: "bg-gold/15 border-gold/70 text-gold",
  "Partial Loss": "bg-loss/15 border-loss/70 text-loss",
  Loss: "bg-loss/20 border-loss text-loss",
  "No Trade": "bg-ink-dim/15 border-ink-dim text-ink-dim",
  Missed: "bg-ink-dim/15 border-ink-dim text-ink-dim",
};

export default function ToggleGroup({ options, value, onChange, colorize }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const isActive = value === opt;
        const activeClass =
          colorize && RESULT_ACTIVE[opt]
            ? `${RESULT_ACTIVE[opt]} chip-on`
            : "bg-accent/20 border-accent text-accent chip-on";
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? "" : opt)}
            className={`btn rounded-lg border px-3 py-1.5 text-sm font-medium ${
              isActive
                ? activeClass
                : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
