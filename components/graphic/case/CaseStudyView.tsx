"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CaseStudy, WorkCategory } from "@/lib/graphic-work";
import { Artwork } from "../Artwork";
import { pieces } from "../pieces";
import { useModalDialog } from "../use-modal-dialog";
import { ArcWheel } from "./ArcWheel";
import { CaseHero } from "./CaseHero";
import { CaseIntro } from "./CaseIntro";
import { CaseText } from "./CaseText";
import { FigureHeader } from "./FigureHeader";
import { MarqueeRows } from "./MarqueeRows";
import { StaggerGrid } from "./StaggerGrid";
import { slotCaption, type Slot } from "./types";
import { useScrollInput } from "./use-scroll-input";

const SAMPLES = 12;

interface CaseStudyViewProps {
  readonly category: WorkCategory;
  readonly study: CaseStudy;
  readonly nextName: string;
  readonly onClose: () => void;
  readonly onNext: () => void;
}

/**
 * One category told as a full-screen story. It covers the whole site, menu included; Close or Escape leaves.
 * While a design is enlarged, Escape puts it away first.
 */
export function CaseStudyView({ category, study, nextName, onClose, onNext }: CaseStudyViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zoomClose = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const goNext = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({ container: scroller }); // drives the opening wall and its title
  const wallInput = useScrollInput(scroller, scrollY); // also hears scrolling up while already at the top
  const veil = useTransform(scrollY, [0, 220], [0, 1]);
  const [zoomed, setZoomed] = useState<Slot | null>(null);
  const [holding, setHolding] = useState(false); // the opening wall is being held
  const slots: readonly Slot[] = pieces(category.items, SAMPLES).map((image, index) => ({ image, index }));
  const designs = category.items.length;
  const count = designs > 0 ? `${String(designs).padStart(2, "0")} ${designs === 1 ? "design" : "designs"}` : "Sample layouts";
  const name = category.title.join(" ");

  useModalDialog(dialog);
  useEffect(() => {
    if (zoomed) zoomClose.current?.focus();
    else opener.current?.focus({ preventScroll: true });
  }, [zoomed]);

  const open = (slot: Slot) => { opener.current = document.activeElement as HTMLElement | null; setZoomed(slot); };

  return (
    <dialog
      ref={dialog}
      className="gd gd-dialog"
      aria-label={`${name} case study`}
      onClose={() => { if (dialog.current?.open) return; onClose(); if (goNext.current) onNext(); }}
      onCancel={(e) => { if (zoomed) { e.preventDefault(); setZoomed(null); } }}
    >
      <button type="button" autoFocus onClick={() => (zoomed ? setZoomed(null) : dialog.current?.close())} ref={zoomClose} style={{ opacity: holding ? 0 : 1 }} className="gd-mono fixed left-1/2 top-5 z-30 flex -translate-x-1/2 transition-opacity duration-300 cursor-pointer items-center gap-2.5 bg-[var(--fg)] py-2 pl-3.5 pr-2 text-[11px] font-bold text-[var(--bg)] shadow-lg">
        {zoomed ? "Back" : "Close"} <kbd className="border border-current px-1.5 py-1 font-[inherit] text-[10px] opacity-70">ESC</kbd>
      </button>

      {/* once you scroll, the page fades out behind the Close button instead of running into it */}
      <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-10 h-28" style={{ opacity: veil, background: "linear-gradient(var(--bg) 30%, transparent)" }} />

      <div ref={scroller} data-lenis-prevent className="h-full overflow-y-auto overflow-x-hidden overscroll-contain" inert={zoomed !== null}>
        <CaseHero slots={slots} title={name} label={study.label} still={zoomed !== null} scrollY={scrollY} wallInput={wallInput} onOpen={open} onHold={setHolding} />
        {/* while the wall is held, everything below it steps out of the way */}
        <div className="transition-opacity duration-300" style={{ opacity: holding ? 0 : 1 }}>
          <CaseIntro study={study} designs={designs} />

          <CaseText heading="The goal" text={study.goal} side="left" />
          <FigureHeader figure="01.1" name={`${name} — selected`} note={count} />
          <StaggerGrid slots={slots} onOpen={open} />

          <CaseText heading="The challenge" text={study.challenge} side="right" />
          <FigureHeader figure="01.2" name={`${name} — in motion`} note="Endless loop" />
          <MarqueeRows slots={slots} scrollY={scrollY} still={zoomed !== null} onOpen={open} />

          <CaseText heading="The result" text={study.result} side="left" />
          <FigureHeader figure="01.3" name={`${name} — the wheel`} note="Drag to spin" />
          <ArcWheel slots={slots} total={designs} still={zoomed !== null} onOpen={open} />

          <button type="button" onClick={() => { goNext.current = true; dialog.current?.close(); }} className="group mt-16 block w-full cursor-pointer border-t border-[var(--line)] py-20 text-left">
            <span className="gd-wide block">
              <span className="gd-mono block text-[11px] text-[var(--muted)]">Next category / Fig. 02</span>
              <span className="mt-4 flex items-center justify-between gap-6 font-extrabold uppercase leading-[0.9] tracking-[-0.045em] transition-colors group-hover:text-[var(--gd-accent)]" style={{ fontSize: "clamp(2.6rem, 9vw, 10rem)" }}>
                {nextName}<span aria-hidden className="transition-transform duration-500 group-hover:translate-x-3">→</span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {zoomed && (
        <figure className="fixed inset-0 z-20 grid place-content-center justify-items-center gap-4 bg-[var(--bg)] p-5 pt-20">
          {zoomed.image ? (
            // eslint-disable-next-line @next/next/no-img-element -- shown at its own proportions, which are not known in advance
            <img src={zoomed.image.src} alt={zoomed.image.alt} className="max-h-[76dvh] max-w-full object-contain shadow-2xl" />
          ) : (
            <span className="relative block h-[70dvh] max-w-[92vw] overflow-hidden rounded-2xl" style={{ aspectRatio: "4 / 5" }}><Artwork index={zoomed.index} label="brand design" /></span>
          )}
          <figcaption className="gd-mono text-center text-[11px] text-[var(--muted)]">{slotCaption(zoomed)}</figcaption>
        </figure>
      )}
    </dialog>
  );
}
