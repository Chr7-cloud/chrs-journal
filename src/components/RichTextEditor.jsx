import { useEffect, useRef } from "react";

const TOOLS = [
  { cmd: "bold", label: "B", title: "Bold (Ctrl+B)", cls: "font-bold" },
  { cmd: "italic", label: "I", title: "Italic (Ctrl+I)", cls: "italic" },
  { cmd: "hiliteColor", label: "H", title: "Highlight", cls: "font-semibold text-accent", arg: "highlight" },
  { cmd: "insertUnorderedList", label: "•", title: "Bullet list", cls: "" },
  { cmd: "insertOrderedList", label: "1.", title: "Numbered list", cls: "" },
];

/**
 * Lightweight rich text editor (bold, italic, highlight, lists) storing HTML.
 * Autosaves through the parent's onChange → draft persistence.
 */
export default function RichTextEditor({ value, onChange, placeholder = "Notes…" }) {
  const ref = useRef(null);
  const lastHtml = useRef(value || "");

  // Sync external value (e.g. draft restore / clear) without killing the caret
  useEffect(() => {
    if (ref.current && (value || "") !== lastHtml.current) {
      ref.current.innerHTML = value || "";
      lastHtml.current = value || "";
    }
  }, [value]);

  const exec = (cmd) => {
    ref.current?.focus();
    if (cmd === "hiliteColor") {
      document.execCommand("hiliteColor", false, "rgba(139,92,246,0.4)");
    } else {
      document.execCommand(cmd, false, null);
    }
    emit();
  };

  const emit = () => {
    const html = ref.current?.innerHTML ?? "";
    lastHtml.current = html;
    onChange(html);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card2/60 transition-colors focus-within:border-accent/50">
      <div className="flex gap-1 border-b border-border/60 px-2 py-1.5">
        {TOOLS.map((t) => (
          <button
            key={t.cmd}
            type="button"
            title={t.title}
            onMouseDown={(e) => {
              e.preventDefault();
              exec(t.cmd);
            }}
            className={`btn rounded-md px-2.5 py-1 text-xs text-ink-dim hover:bg-white/8 hover:text-ink ${t.cls}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-placeholder={placeholder}
        className="rte-content px-3 py-2.5 text-sm text-ink"
        onInput={emit}
        onPaste={(e) => {
          // Paste as plain text to keep stored HTML clean
          const text = e.clipboardData?.getData("text/plain");
          if (text) {
            e.preventDefault();
            document.execCommand("insertText", false, text);
          }
        }}
        suppressContentEditableWarning
      />
    </div>
  );
}
