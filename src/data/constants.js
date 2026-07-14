export const SCENARIOS = [
  "NY Rev Bull",
  "NY Rev Bear",
  "NY Continuation",
  "Consolidation",
  "Search & Destroy",
];

export const SESSION_LEVELS = [
  { key: "ash", label: "AS.H" },
  { key: "asl", label: "AS.L" },
  { key: "loh", label: "LO.H" },
  { key: "lol", label: "LO.L" },
];

export const FIRST_TAKEN_OPTIONS = ["LO.H first", "LO.L first", "Neither", "N/A"];

export const BIAS_OPTIONS = ["Yes", "No", "No trade day"];

export const DIRECTIONS = ["Long", "Short", "No Trade"];

export const FIB_TYPES = ["Manipulation", "OTE", "Waiting for Structure"];

export const ENTRY_LEVELS = ["0.5", "0.618", "0.786", "Market"];

export const RESULTS = [
  "Win",
  "Partial Win",
  "Break Even",
  "Scratch",
  "Partial Loss",
  "Loss",
  "No Trade",
  "Missed",
];

// Result families used for stats and coloring
export const WIN_RESULTS = ["Win", "Partial Win"];
export const LOSS_RESULTS = ["Loss", "Partial Loss"];
export const NEUTRAL_RESULTS = ["Break Even", "Scratch"];

export const TRADING_SESSIONS = ["Asia", "London", "NY Pre-market", "NY Open", "Other"];

export const MARKET_CONDITIONS = ["Trending", "Ranging", "Choppy", "News-driven", "Volatile"];

export const VOLATILITY_LEVELS = ["Low", "Medium", "High"];

export const SETUP_QUALITIES = ["A+", "A", "B", "C"];

export const MISTAKE_TAGS = [
  "Daily scenario complete",
  "Traded outside window",
  "Search & Destroy day",
  "Wrong bias called",
  "Chased entry",
  "Moved stop",
  "Wrong fib drawn",
  "News event",
  "Revenge trade",
  "Over max losses (2)",
  "No clear setup",
  "Used market order not limit",
  "Poor risk management",
  "Entered too early",
];

export const DEFAULT_TAGS = [
  "FOMO",
  "Liquidity Sweep",
  "SMT",
  "Manipulation",
  "OTE",
  "Continuation",
  "Reversal",
  "News",
  "A+",
  "Mistake",
  "Perfect Trade",
];

export const CHECKLIST_ITEMS = [
  { key: "dailyBias", label: "Followed daily bias" },
  { key: "confirmation", label: "Waited for confirmation" },
  { key: "riskRespected", label: "Respected risk" },
  { key: "noRevenge", label: "No revenge trading" },
  { key: "noFomo", label: "No FOMO" },
  { key: "noChasing", label: "No chasing" },
  { key: "liquidity", label: "Waited for liquidity" },
  { key: "noOvertrading", label: "No overtrading" },
  { key: "followedPlan", label: "Followed trading plan" },
  { key: "patient", label: "Remained patient" },
];

// Pre-trade psychology metrics, all rated 1–10
export const PSYCH_PRE_METRICS = [
  { key: "mood", label: "Mood" },
  { key: "confidence", label: "Confidence" },
  { key: "stress", label: "Stress", inverted: true },
  { key: "patience", label: "Patience" },
  { key: "discipline", label: "Discipline" },
  { key: "focus", label: "Focus" },
  { key: "fear", label: "Fear", inverted: true },
  { key: "greed", label: "Greed", inverted: true },
  { key: "energy", label: "Energy" },
  { key: "sleepQuality", label: "Sleep quality" },
];

export const YES_NO = ["Yes", "No"];

export const EMOTIONS = [
  { value: 1, emoji: "😤", label: "Tilted" },
  { value: 2, emoji: "😟", label: "Anxious" },
  { value: 3, emoji: "😐", label: "Neutral" },
  { value: 4, emoji: "🙂", label: "Calm" },
  { value: 5, emoji: "🔒", label: "Locked in" },
];

export const RESULT_BG = {
  Win: "bg-win/15 text-win border-win/40",
  "Partial Win": "bg-win/10 text-win border-win/30",
  "Break Even": "bg-gold/15 text-gold border-gold/40",
  Scratch: "bg-gold/10 text-gold border-gold/30",
  "Partial Loss": "bg-loss/10 text-loss border-loss/30",
  Loss: "bg-loss/15 text-loss border-loss/40",
  "No Trade": "bg-ink-dim/10 text-ink-dim border-border",
  Missed: "bg-ink-dim/10 text-ink-dim border-border",
};

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const ACCENT_COLORS = [
  { key: "violet", label: "Violet", value: "#8b5cf6" },
  { key: "indigo", label: "Indigo", value: "#6366f1" },
  { key: "cyan", label: "Cyan", value: "#22d3ee" },
  { key: "magenta", label: "Magenta", value: "#d946ef" },
  { key: "gold", label: "Gold", value: "#d4af37" },
];
