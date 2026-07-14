import { useState } from "react";
import { useJournal } from "../context/JournalContext";

/** Reusable tag picker: toggle existing tags, create new ones inline. */
export default function TagInput({ selected, onChange }) {
  const { tags, addTag } = useJournal();
  const [draft, setDraft] = useState("");

  const toggle = (tag) => {
    onChange(selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag]);
  };

  const createTag = () => {
    const clean = draft.trim();
    if (!clean) return;
    addTag(clean);
    if (!selected.includes(clean)) onChange([...selected, clean]);
    setDraft("");
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => {
          const on = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(tag)}
              className={`btn rounded-full border px-3 py-1 text-xs font-medium ${
                on
                  ? "border-accent bg-accent/20 text-accent chip-on"
                  : "border-border bg-card2/60 text-ink-dim hover:border-accent/50 hover:text-ink"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              createTag();
            }
          }}
          placeholder="New tag…"
          className="w-40 rounded-lg border border-border bg-card2/60 px-3 py-1.5 text-xs text-ink outline-none focus:border-accent/50"
        />
        <button
          type="button"
          onClick={createTag}
          className="btn rounded-lg border border-border px-3 py-1.5 text-xs text-ink-dim hover:border-accent/50 hover:text-ink"
        >
          + Add
        </button>
      </div>
    </div>
  );
}
