"use client";

import { playSound } from "@/lib/sound/engine";
import { motion } from "motion/react";
import { HoverLetters } from "../fx/HoverLetters";
import type { WorkSection } from "@/lib/graphic-work";
import type { OpenSlot, Slot } from "./case/types";

const pad = (n: number): string => String(n).padStart(2, "0");
const EASE = [0.2, 0.8, 0.2, 1] as const;
const SETS = 4; // each row repeats its banners this many times, so it can loop without a gap (see graphic.css)

function Row({ slots, way, seconds, tilt, onOpen }: { slots: readonly Slot[]; way: "forward" | "back"; seconds: number; tilt: number; onOpen: OpenSlot }) {
  return (
    <div className="gd-reel py-4" data-way={way} style={{ rotate: `${tilt}deg` }}>
      <div className="gd-reel-track" style={{ animationDuration: `${seconds}s` }}>
        {Array.from({ length: SETS }, (_, set) => slots.map((slot) => (
          <button
            key={`${set}-${slot.image.src}`}
            type="button"
            data-sound="none"
            tabIndex={set === 0 ? 0 : -1}
            aria-hidden={set !== 0}
            aria-label={`View ${slot.image.alt}`}
            onClick={() => { playSound("open"); onOpen(slot); }}
            className="group relative mr-5 block shrink-0 cursor-zoom-in overflow-hidden rounded-xl shadow-[0_24px_44px_-18px_rgba(0,0,0,.6)] ring-1 ring-white/10 transition-[transform,box-shadow] duration-500 hover:z-10 hover:scale-[1.05] hover:ring-2 hover:ring-[var(--gd-accent)]"
            style={{ width: "clamp(300px, 40vw, 600px)", aspectRatio: `${slot.image.width} / ${slot.image.height}` }}
          >
            {/* a plain image, not next/image: the banners keep moving, so each must already be there */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slot.image.src} alt="" width={slot.image.width} height={slot.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
            <span className="gd-mono absolute inset-x-0 bottom-0 translate-y-full bg-[linear-gradient(transparent,rgba(0,0,0,.8))] px-4 pb-3 pt-8 text-left text-[10px] text-white transition-transform duration-300 group-hover:translate-y-0">{slot.image.caption}</span>
          </button>
        )))}
      </div>
    </div>
  );
}

/** The Banners section: the wide designs from every client, mixed, drifting past in two tilted rows. Choose one to see it whole. */
export function BannerSection({ section, number, slots, onOpen }: { section: WorkSection; number: number; slots: readonly Slot[]; onOpen: OpenSlot }) {
  const top = slots.filter((_, i) => i % 2 === 0);
  const bottom = slots.filter((_, i) => i % 2 === 1);
  return (
    <section id={`gd-${section.id}`} data-section={section.id} aria-labelledby={`gd-${section.id}-title`} className="gd-grid-bg relative scroll-mt-32 pb-12 pt-14 max-md:pb-4 max-md:pt-8 md:pt-20">
      <motion.div className="gd-wide grid items-end gap-6 max-md:gap-3 lg:grid-cols-[1.4fr_1fr] lg:gap-16" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.85, ease: EASE }}>
        <div>
          <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{pad(number)} — {section.title}</p>
          <h2 id={`gd-${section.id}-title`} className="mt-4 font-extrabold uppercase leading-[0.92] tracking-[-0.04em] max-md:mt-2 max-md:!text-[1.65rem] max-md:leading-none" style={{ fontSize: "clamp(2rem, 4.2vw, 4.2rem)" }}><HoverLetters text={section.headline} /></h2>
        </div>
        <div>
          <p className="max-w-md leading-relaxed text-[var(--muted)] max-md:line-clamp-3 max-md:text-sm">{section.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2 max-md:hidden">
            {section.services.map((service) => <li key={service} className="gd-mono border border-[var(--line)] px-2.5 py-1.5 text-[10px]">{service}</li>)}
          </ul>
        </div>
      </motion.div>
      <motion.div className="mt-8 overflow-x-clip max-md:mt-4" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1, ease: EASE }}>
        <Row slots={top} way="forward" seconds={56} tilt={-2} onOpen={onOpen} />
        <Row slots={bottom} way="back" seconds={48} tilt={-2} onOpen={onOpen} />
      </motion.div>
      <p className="gd-mono gd-wide mt-3 text-[10.5px] text-[var(--muted)]">{pad(slots.length)} banners · point at a row to hold it, choose one to see it whole</p>
    </section>
  );
}
