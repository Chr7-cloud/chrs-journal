/** Tap-to-rate 1–10 segmented bar. Inverted metrics (stress/fear/greed) color hot. */
export default function RatingBar({ label, value, onChange, inverted = false }) {
  const active = Number(value) || 0;
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 shrink-0 text-xs font-medium text-ink-dim">{label}</span>
      <div className="flex flex-1 gap-1" role="radiogroup" aria-label={label}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const on = n <= active;
          const hot = inverted && on && active >= 7;
          const good = !inverted && on && active >= 7;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={active === n}
              aria-label={`${label} ${n}`}
              onClick={() => onChange(active === n ? 0 : n)}
              className={`h-5 flex-1 rounded-sm transition-all duration-150 active:scale-90 ${
                on
                  ? hot
                    ? "bg-loss/80"
                    : good
                      ? "bg-win/80"
                      : "bg-accent/70"
                  : "bg-white/8 hover:bg-white/15"
              }`}
              style={{ minWidth: 10 }}
            />
          );
        })}
      </div>
      <span className="w-6 shrink-0 text-right text-xs font-semibold tabular-nums text-ink">
        {active || "—"}
      </span>
    </div>
  );
}
