export default function MultiToggleGroup({
  options,
  selected,
  onToggle,
  activeClass = "bg-win/20 border-win text-win chip-on",
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const key = opt.key ?? opt;
        const label = opt.label ?? opt;
        const isActive = selected.includes(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(key)}
            className={`btn rounded-lg border px-3 py-1.5 text-sm font-medium ${
              isActive
                ? activeClass
                : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
