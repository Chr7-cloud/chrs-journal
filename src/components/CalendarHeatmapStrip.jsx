const STATUS_CLASS = {
  win: "bg-win",
  loss: "bg-loss",
  flat: "bg-notrade",
  notrade: "bg-notrade/60",
  weekend: "bg-border",
  empty: "bg-card2",
};

const STATUS_LABEL = {
  win: "Win day",
  loss: "Loss day",
  flat: "Flat",
  notrade: "No trade",
  weekend: "Weekend",
  empty: "No entry",
};

export default function CalendarHeatmapStrip({ days }) {
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {days.map((d) => (
          <div
            key={d.date}
            title={`${d.date} — ${STATUS_LABEL[d.status]}${d.pnl ? ` ($${d.pnl.toFixed(0)})` : ""}`}
            className={`h-5 w-5 rounded-sm ${STATUS_CLASS[d.status]}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-dim">
        <Legend swatch="bg-win" label="Win" />
        <Legend swatch="bg-loss" label="Loss" />
        <Legend swatch="bg-notrade/60" label="No trade" />
        <Legend swatch="bg-border" label="Weekend / no entry" />
      </div>
    </div>
  );
}

function Legend({ swatch, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}
