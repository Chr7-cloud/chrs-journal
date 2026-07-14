import { useState } from "react";

/** Collapsible glass form section with a gold-standard header. */
export default function Section({ title, children, defaultOpen = true, badge }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="glass overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
          {title}
          {badge != null && (
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold text-accent">{badge}</span>
          )}
        </span>
        <span
          className={`text-ink-mute transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          style={{ transitionTimingFunction: "var(--ease-out-expo)" }}
        >
          ▾
        </span>
      </button>
      {open && <div className="fade-in px-4 pb-4">{children}</div>}
    </div>
  );
}
