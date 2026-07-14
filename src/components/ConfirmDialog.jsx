import { useEffect } from "react";

export default function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="glass-deep rise-in w-full max-w-sm rounded-2xl p-5" role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <p className="mt-2 text-sm text-ink-dim">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="btn rounded-lg border border-border px-3 py-1.5 text-sm text-ink-dim hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn rounded-lg border border-loss bg-loss/20 px-3 py-1.5 text-sm font-medium text-loss hover:bg-loss/30"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
