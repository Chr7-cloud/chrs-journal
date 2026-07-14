import { DEFAULT_TAGS } from "./constants";

const TRADES_KEY = "chrsJournal.trades";
const SETTINGS_KEY = "chrsJournal.settings";
const TAGS_KEY = "chrsJournal.tags";
const DRAFT_KEY = "chrsJournal.draft";

// Legacy keys from the v1 app — migrated once on first load
const LEGACY_TRADES_KEY = "ivanJournal.trades";
const LEGACY_SETTINGS_KEY = "ivanJournal.settings";

export const DEFAULT_SETTINGS = {
  startingBalance: 49865.5,
  contracts: 5,
  // Appearance
  animationLevel: "full", // full | reduced | off
  particlesEnabled: true,
  galaxyIntensity: "medium", // off | low | medium | high
  accentColor: "violet",
  glowIntensity: "medium", // low | medium | high
  autosaveInterval: 0, // 0 = instant
};

function migrateLegacy() {
  try {
    if (!localStorage.getItem(TRADES_KEY) && localStorage.getItem(LEGACY_TRADES_KEY)) {
      localStorage.setItem(TRADES_KEY, localStorage.getItem(LEGACY_TRADES_KEY));
      localStorage.removeItem(LEGACY_TRADES_KEY);
    }
    if (!localStorage.getItem(SETTINGS_KEY) && localStorage.getItem(LEGACY_SETTINGS_KEY)) {
      localStorage.setItem(SETTINGS_KEY, localStorage.getItem(LEGACY_SETTINGS_KEY));
      localStorage.removeItem(LEGACY_SETTINGS_KEY);
    }
  } catch {
    /* localStorage unavailable — nothing to migrate */
  }
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function exampleTrade() {
  return {
    id: Date.now() - 1000,
    date: todayISO(),
    time: "13:42",
    balanceBefore: DEFAULT_SETTINGS.startingBalance,
    scenario: "NY Rev Bear",
    levels: { ash: false, asl: false, loh: true, lol: false },
    firstTaken: "LO.H first",
    biasCorrect: "No",
    direction: "Short",
    fibType: "OTE",
    entryLevel: "0.618",
    entryPrice: 19850.25,
    stopPrice: 19862.75,
    tpPrice: 19800.25,
    result: "Loss",
    pnl: -125,
    rMultiple: -1,
    why: "London high swept and manipulation candle closed back below the range, expected NY reversal short into the 0.618 golden pocket.",
    whatWentWell: "Waited for the OTE fib to fully form before entering, didn't chase the initial wick.",
    lesson: "Scenario had already partially played out before I got the fib drawn — need to be faster identifying the daily scenario in the pre-market window.",
    mistakes: ["Daily scenario complete"],
    emotion: 3,
  };
}

export function loadTrades() {
  migrateLegacy();
  try {
    const raw = localStorage.getItem(TRADES_KEY);
    if (!raw) {
      const seed = [exampleTrade()];
      localStorage.setItem(TRADES_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveTrades(trades) {
  localStorage.setItem(TRADES_KEY, JSON.stringify(trades));
}

export function loadSettings() {
  migrateLegacy();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadTags() {
  try {
    const raw = localStorage.getItem(TAGS_KEY);
    if (!raw) return [...DEFAULT_TAGS];
    return JSON.parse(raw);
  } catch {
    return [...DEFAULT_TAGS];
  }
}

export function saveTags(tags) {
  localStorage.setItem(TAGS_KEY, JSON.stringify(tags));
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* quota exceeded — screenshots live in IndexedDB so this should not happen */
  }
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export function clearAllData() {
  localStorage.removeItem(TRADES_KEY);
  localStorage.removeItem(SETTINGS_KEY);
  localStorage.removeItem(TAGS_KEY);
  localStorage.removeItem(DRAFT_KEY);
}
