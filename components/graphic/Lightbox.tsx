"use client";

import { playSound } from "@/lib/sound/engine";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { WorkImage } from "@/lib/graphic-work";
import { useModalDialog } from "./use-modal-dialog";

/** One design shown large and whole. Arrows step through the others; Escape or Close leaves. */
export function Lightbox({ images, start, onClose }: { images: readonly WorkImage[]; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(start);
  const image = images[at];
  const step = (by: number) => { playSound("slide", { pitch: by > 0 ? 3 : 0 }); setAt((i) => (i + by + images.length) % images.length); };
  useEffect(() => { playSound("open"); }, []);

  useModalDialog(dialog);

  return (
    <dialog
      ref={dialog}
      className="gd gd-dialog"
      aria-label={image.alt}
      onClose={() => { if (!dialog.current?.open) { playSound("close"); onClose(); } }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}
    >
      <div className="flex h-full flex-col gap-3 p-3 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="gd-mono text-[11px] text-[var(--muted)]"><b className="text-[var(--gd-accent)]">{String(at + 1).padStart(2, "0")}</b> / {String(images.length).padStart(2, "0")}</p>
          <button type="button" data-sound="own" autoFocus onClick={() => dialog.current?.close()} className="btn cursor-pointer">Close ✕</button>
        </div>
        <div className="relative min-h-0 flex-1">
          <Image key={image.src} src={image.src} alt={image.alt} fill sizes="100vw" className="gd-zoom-in object-contain" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <button type="button" data-sound="none" onClick={() => step(-1)} aria-label="Previous design" className="btn cursor-pointer">←</button>
          <p aria-live="polite" className="gd-mono text-center text-[11px]">{image.caption}</p>
          <button type="button" data-sound="none" onClick={() => step(1)} aria-label="Next design" className="btn cursor-pointer">→</button>
        </div>
      </div>
    </dialog>
  );
}
