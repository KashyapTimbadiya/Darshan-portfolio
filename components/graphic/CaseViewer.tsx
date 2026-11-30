"use client";

import { useEffect, useRef, useState } from "react";
import type { WorkCategory } from "@/lib/graphic-work";
import { Artwork } from "./Artwork";
import { galleryEntries } from "./pieces";
import { useModalDialog } from "./use-modal-dialog";

/** The whole of one category: a grid of every piece; choosing one shows it large. Escape steps back, then closes. */
export function CaseViewer({ category, onClose }: { category: WorkCategory; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const gridPlace = useRef(0);
  const lastZoomed = useRef<number | null>(null);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const entries = galleryEntries(category);
  const big = zoomed === null ? null : entries[zoomed];

  useModalDialog(dialog);

  // keep keyboard users and the grid's scroll position where they were
  useEffect(() => {
    if (zoomed !== null) {
      lastZoomed.current = zoomed;
      if (scroller.current) scroller.current.scrollTop = 0;
      backButton.current?.focus();
    } else if (lastZoomed.current !== null) {
      if (scroller.current) scroller.current.scrollTop = gridPlace.current;
      thumbs.current[lastZoomed.current]?.focus({ preventScroll: true });
    }
  }, [zoomed]);

  const zoom = (i: number) => { gridPlace.current = scroller.current?.scrollTop ?? 0; setZoomed(i); };

  return (
    <dialog
      ref={dialog}
      className="gd gd-dialog"
      aria-label={`${category.title.join(" ")} work`}
      onClose={() => { if (!dialog.current?.open) onClose(); }}
      onCancel={(e) => { if (zoomed !== null) { e.preventDefault(); setZoomed(null); } }}
    >
      <div ref={scroller} data-lenis-prevent className="h-full overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--bg)] px-5 py-4">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{category.title.join(" ")}</h2>
          <div className="flex gap-2">
            {big && <button ref={backButton} type="button" onClick={() => setZoomed(null)} className="btn cursor-pointer">← All pieces</button>}
            <button type="button" onClick={() => dialog.current?.close()} className="btn cursor-pointer">Close ✕</button>
          </div>
        </div>
        {big && (
          <figure className="grid place-items-center gap-4 p-5">
            {big.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- shown at its own proportions, which are not known in advance
              <img src={big.image.src} alt={big.image.alt} className="max-h-[78dvh] max-w-full object-contain shadow-2xl" />
            ) : (
              <span className="relative block h-[70dvh] max-w-full overflow-hidden rounded-lg" style={{ aspectRatio: "4 / 5" }}><Artwork index={zoomed ?? 0} label={big.group} /></span>
            )}
            <figcaption className="gd-mono text-center text-[11px] text-[var(--muted)]">{big.image?.caption ?? `${big.group} · sample`}</figcaption>
          </figure>
        )}
        <ul hidden={big !== null} className={big ? undefined : "mx-auto grid max-w-[1186px] grid-cols-2 gap-4 p-5 md:grid-cols-3"}>
          {entries.map((entry, i) => (
            <li key={i}>
              <button ref={(el) => { thumbs.current[i] = el; }} type="button" onClick={() => zoom(i)} aria-label={`View ${entry.image?.alt ?? `sample ${i + 1}, ${entry.group}`}`} className="relative block w-full cursor-pointer overflow-hidden rounded-lg border border-[var(--line)] transition-transform duration-300 hover:-translate-y-1" style={{ aspectRatio: "4 / 5" }}>
                <Artwork image={entry.image} index={i} label={entry.group} sizes="(min-width: 768px) 380px, 50vw" />
              </button>
              <p className="gd-mono mt-2 truncate text-[10px] text-[var(--muted)]">{entry.image?.caption ?? entry.group}</p>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
