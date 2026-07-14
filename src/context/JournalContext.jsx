import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  loadTrades,
  saveTrades,
  loadSettings,
  saveSettings,
  loadTags,
  saveTags,
  clearAllData,
  DEFAULT_SETTINGS,
} from "../data/storage";
import { clearAllImages } from "../data/imageStore";
import { ACCENT_COLORS } from "../data/constants";

const JournalContext = createContext(null);

const GLOW_ALPHA = { low: 0.12, medium: 0.22, high: 0.35 };

export function JournalProvider({ children }) {
  const [trades, setTrades] = useState(() => loadTrades());
  const [settings, setSettings] = useState(() => loadSettings());
  const [tags, setTags] = useState(() => loadTags());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveTrades(trades);
  }, [trades]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveTags(tags);
  }, [tags]);

  // Apply accent color + glow intensity as CSS variables
  useEffect(() => {
    const accent = ACCENT_COLORS.find((a) => a.key === settings.accentColor) ?? ACCENT_COLORS[0];
    const root = document.documentElement;
    root.style.setProperty("--color-accent", accent.value);
    root.style.setProperty("--glow-alpha", GLOW_ALPHA[settings.glowIntensity] ?? 0.22);
    root.dataset.motion = settings.animationLevel;
  }, [settings.accentColor, settings.glowIntensity, settings.animationLevel]);

  const showToast = useCallback((message, tone = "win") => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  const addTrade = useCallback(
    (trade) => {
      setTrades((prev) => [{ ...trade, id: Date.now() }, ...prev]);
      showToast("Trade saved ✓");
    },
    [showToast]
  );

  const deleteTrade = useCallback((id) => {
    setTrades((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addTag = useCallback((tag) => {
    const clean = tag.trim();
    if (!clean) return;
    setTags((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  }, []);

  const removeTag = useCallback((tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const importData = useCallback((data) => {
    if (Array.isArray(data.trades)) setTrades(data.trades);
    if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    if (Array.isArray(data.tags)) setTags(data.tags);
  }, []);

  const resetAll = useCallback(() => {
    clearAllData();
    clearAllImages().catch(() => {});
    setTrades([]);
    setSettings({ ...DEFAULT_SETTINGS });
    setTags(loadTags());
  }, []);

  const currentBalance = useMemo(() => {
    const totalPnl = trades.reduce((sum, t) => sum + (Number(t.pnl) || 0), 0);
    return settings.startingBalance + totalPnl;
  }, [trades, settings.startingBalance]);

  const value = useMemo(
    () => ({
      trades,
      settings,
      tags,
      toast,
      currentBalance,
      addTrade,
      deleteTrade,
      addTag,
      removeTag,
      updateSettings,
      importData,
      resetAll,
      showToast,
      dismissToast: () => setToast(null),
    }),
    [trades, settings, tags, toast, currentBalance, addTrade, deleteTrade, addTag, removeTag, updateSettings, importData, resetAll, showToast]
  );

  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error("useJournal must be used within JournalProvider");
  return ctx;
}
