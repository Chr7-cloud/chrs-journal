import { useEffect } from "react";
import { useJournal } from "../context/JournalContext";

const TONE = {
  win: "border-win/40 text-win",
  loss: "border-loss/40 text-loss",
  accent: "border-accent/40 text-accent",
};

export default function Toast() {
  const { toast, dismissToast } = useJournal();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(dismissToast, 2400);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      className={`glass-deep rise-in fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-2xl ${TONE[toast.tone] || TONE.win}`}
    >
      {toast.message}
    </div>
  );
}
