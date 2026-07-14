import { useCallback, useEffect, useRef, useState } from "react";
import { loadDraft, saveDraft, clearDraft } from "../data/storage";

/**
 * Form state that persists automatically. Every change is written to
 * localStorage (screenshots live in IndexedDB and are referenced by id),
 * so the draft survives navigation, refresh, and tab closure.
 * Only `clear()` (submit / discard) removes it.
 */
export function useDraft(makeEmpty) {
  const restored = useRef(false);
  const [form, setForm] = useState(() => {
    const stored = loadDraft();
    if (stored) {
      restored.current = true;
      // Merge over the empty shape so new fields added later get defaults
      const empty = makeEmpty();
      return { ...empty, ...stored, levels: { ...empty.levels, ...stored.levels } };
    }
    return makeEmpty();
  });

  const skipNextSave = useRef(false);

  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    saveDraft(form);
  }, [form]);

  const clear = useCallback(() => {
    clearDraft();
    skipNextSave.current = true;
    restored.current = false;
    setForm(makeEmpty());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { form, setForm, clear, wasRestored: restored.current };
}
