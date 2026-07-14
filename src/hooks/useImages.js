import { useEffect, useState } from "react";
import { getImage } from "../data/imageStore";

/** Resolves screenshot ids to object URLs; revokes them on cleanup. */
export function useImages(ids) {
  const [urls, setUrls] = useState({});
  const key = (ids || []).join(",");

  useEffect(() => {
    let cancelled = false;
    const created = [];

    async function load() {
      const next = {};
      for (const id of ids || []) {
        try {
          const blob = await getImage(id);
          if (blob) {
            const url = URL.createObjectURL(blob);
            created.push(url);
            next[id] = url;
          }
        } catch {
          /* image missing — skip */
        }
      }
      if (!cancelled) setUrls(next);
      else created.forEach((u) => URL.revokeObjectURL(u));
    }
    load();

    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return urls;
}
