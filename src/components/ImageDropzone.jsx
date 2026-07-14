import { useCallback, useEffect, useRef, useState } from "react";
import { putImage } from "../data/imageStore";

/**
 * Drag-and-drop + click-to-browse + global Ctrl/Cmd+V paste target.
 * Stores blobs in IndexedDB and reports ids upward.
 */
export default function ImageDropzone({ onAdd }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const ingest = useCallback(
    async (files) => {
      const images = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (images.length === 0) return;
      setBusy(true);
      try {
        for (const file of images) {
          const id = await putImage(file);
          onAdd(id);
        }
      } finally {
        setBusy(false);
      }
    },
    [onAdd]
  );

  // Global paste: Ctrl+V anywhere on the page adds the screenshot
  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files = [];
      for (const item of items) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        ingest(files);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [ingest]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        ingest(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-all duration-200 ${
        dragging
          ? "border-accent bg-accent/10 scale-[1.01]"
          : "border-border bg-card2/40 hover:border-accent/50 hover:bg-card2/70"
      }`}
    >
      <span className="text-2xl" aria-hidden="true">
        {busy ? "⏳" : "🖼️"}
      </span>
      <span className="text-sm font-medium text-ink-dim">
        {busy ? "Saving…" : "Drop screenshots, click to browse, or press Ctrl+V to paste"}
      </span>
      <span className="text-xs text-ink-mute">PNG · JPG · WebP — stored locally, multiple allowed</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          ingest(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
