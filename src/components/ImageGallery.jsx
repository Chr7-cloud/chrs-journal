import { useState } from "react";
import { useImages } from "../hooks/useImages";
import Lightbox from "./Lightbox";

/** Thumbnail grid for a trade's screenshots with fullscreen viewing. */
export default function ImageGallery({ ids, onRemove }) {
  const urls = useImages(ids);
  const [open, setOpen] = useState(-1);

  const ordered = (ids || []).filter((id) => urls[id]);
  if (ordered.length === 0) return null;
  const urlList = ordered.map((id) => urls[id]);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {ordered.map((id, idx) => (
          <div key={id} className="group relative">
            <button
              type="button"
              onClick={() => setOpen(idx)}
              className="block overflow-hidden rounded-lg border border-border transition-all duration-200 hover:border-accent/60 hover:shadow-lg"
              aria-label={`View screenshot ${idx + 1}`}
            >
              <img
                src={urls[id]}
                alt={`Screenshot ${idx + 1}`}
                loading="lazy"
                className="h-20 w-28 object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(id)}
                aria-label="Remove screenshot"
                className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-loss text-[10px] font-bold text-white shadow group-hover:flex"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
      {open >= 0 && (
        <Lightbox
          urls={urlList}
          index={open}
          onClose={() => setOpen(-1)}
          onDelete={onRemove ? (idx) => onRemove(ordered[idx]) : undefined}
        />
      )}
    </>
  );
}
