import { useCallback, useEffect, useState } from "react";

/** Fullscreen viewer with zoom, keyboard navigation, and optional delete. */
export default function Lightbox({ urls, index, onClose, onDelete }) {
  const [i, setI] = useState(index);
  const [zoomed, setZoomed] = useState(false);

  const prev = useCallback(() => setI((n) => (n - 1 + urls.length) % urls.length), [urls.length]);
  const next = useCallback(() => setI((n) => (n + 1) % urls.length), [urls.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  if (i >= urls.length) {
    onClose();
    return null;
  }

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Screenshot viewer"
      onClick={onClose}
    >
      <img
        src={urls[i]}
        alt={`Screenshot ${i + 1} of ${urls.length}`}
        onClick={(e) => {
          e.stopPropagation();
          setZoomed((z) => !z);
        }}
        className={`max-h-[88vh] max-w-[92vw] rounded-lg object-contain shadow-2xl transition-transform duration-300 ${
          zoomed ? "scale-175 cursor-zoom-out" : "cursor-zoom-in"
        }`}
        style={{ transitionTimingFunction: "var(--ease-out-expo)" }}
      />

      <div
        className="glass-deep absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl px-3 py-2"
        onClick={(e) => e.stopPropagation()}
      >
        {urls.length > 1 && (
          <>
            <button type="button" onClick={prev} aria-label="Previous" className="btn rounded-lg px-3 py-1 text-ink-dim hover:text-ink">
              ←
            </button>
            <span className="text-xs tabular-nums text-ink-dim">
              {i + 1} / {urls.length}
            </span>
            <button type="button" onClick={next} aria-label="Next" className="btn rounded-lg px-3 py-1 text-ink-dim hover:text-ink">
              →
            </button>
            <span className="mx-1 h-4 w-px bg-border" />
          </>
        )}
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          className="btn rounded-lg px-3 py-1 text-xs text-ink-dim hover:text-ink"
        >
          {zoomed ? "Reset zoom" : "Zoom"}
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={() => {
              onDelete(i);
              if (urls.length <= 1) onClose();
              else setI((n) => Math.min(n, urls.length - 2));
            }}
            className="btn rounded-lg px-3 py-1 text-xs text-loss hover:bg-loss/10"
          >
            Remove
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close" className="btn rounded-lg px-3 py-1 text-xs text-ink-dim hover:text-ink">
          Close ✕
        </button>
      </div>
    </div>
  );
}
