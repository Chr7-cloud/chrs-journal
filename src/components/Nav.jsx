import { NavLink } from "react-router-dom";
import { useJournal } from "../context/JournalContext";
import { useAnimatedNumber } from "../hooks/useAnimatedNumber";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/log", label: "Log Trade" },
  { to: "/journal", label: "Journal" },
  { to: "/calendar", label: "Calendar" },
  { to: "/stats", label: "Stats" },
  { to: "/settings", label: "Settings" },
];

export default function Nav() {
  const { currentBalance } = useJournal();
  const balance = useAnimatedNumber(currentBalance);

  return (
    <header className="glass-deep sticky top-0 z-40 border-x-0 border-t-0 rounded-none">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <span className="bg-gradient-to-r from-accent to-ink bg-clip-text text-lg font-bold tracking-wide text-transparent select-none">
            CHR'S JOURNAL
          </span>
          <nav className="flex flex-wrap gap-1" aria-label="Main">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `btn rounded-lg px-3 py-1.5 text-sm font-medium ${
                    isActive
                      ? "bg-accent/15 text-accent chip-on"
                      : "text-ink-dim hover:bg-white/5 hover:text-ink"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="glass rounded-lg border border-border px-3 py-1.5 text-sm">
          <span className="text-ink-dim">Balance </span>
          <span className="font-semibold tabular-nums text-accent">
            $
            {balance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      </div>
    </header>
  );
}
