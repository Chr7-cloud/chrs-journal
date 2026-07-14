import { useAnimatedNumber } from "../hooks/useAnimatedNumber";

const TONES = {
  win: "text-win",
  loss: "text-loss",
  accent: "text-accent",
  gold: "text-gold",
  default: "text-ink",
};

/**
 * value: preformatted string, OR pass numeric + format for animated counting.
 */
export default function StatCard({ label, value, numeric, format, sub, tone = "default" }) {
  const animated = useAnimatedNumber(Number.isFinite(numeric) ? numeric : 0);
  const display = Number.isFinite(numeric) ? (format ? format(animated) : animated.toFixed(0)) : value;

  return (
    <div className="glass glass-hover p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-ink-mute">{label}</div>
      <div className={`mt-1 text-2xl font-bold tabular-nums ${TONES[tone] || TONES.default}`}>{display}</div>
      {sub && <div className="mt-1 text-xs text-ink-dim">{sub}</div>}
    </div>
  );
}
