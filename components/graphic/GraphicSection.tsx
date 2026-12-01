"use client";

import { HoverLetters } from "../fx/HoverLetters";
import { motion } from "motion/react";
import type { WorkSection } from "@/lib/graphic-work";
import { FigureHeader } from "./case/FigureHeader";
import { DesignDeck } from "./case/DesignDeck";
import { Gallery } from "./case/Gallery";
import type { OpenSlot, Slot } from "./case/types";

const pad = (n: number): string => String(n).padStart(2, "0");

/** One section of the page: its heading, what it covers, and every design in it. */
export function GraphicSection({ section, number, slots, onOpen }: { section: WorkSection; number: number; slots: readonly Slot[]; onOpen: OpenSlot }) {
  return (
    <section id={`gd-${section.id}`} data-section={section.id} aria-labelledby={`gd-${section.id}-title`} className="gd-grid-bg relative scroll-mt-32 pb-10 pt-20 max-md:pb-2 max-md:pt-8 md:pt-28">
      <motion.div className="gd-wide grid items-end gap-6 max-md:gap-3 lg:grid-cols-[1.4fr_1fr] lg:gap-16" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.85, ease: [0.2, 0.8, 0.2, 1] }}>
        <div>
          <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{pad(number)} — {section.title}</p>
          <h2 id={`gd-${section.id}-title`} className="mt-4 font-extrabold uppercase leading-[0.92] tracking-[-0.04em] max-md:mt-2 max-md:!text-[1.65rem] max-md:leading-none" style={{ fontSize: "clamp(2.2rem, 5.4vw, 5.4rem)" }}><HoverLetters text={section.headline} /></h2>
        </div>
        <div>
          <p className="max-w-md leading-relaxed text-[var(--muted)] max-md:line-clamp-2 max-md:text-sm max-md:[@media(max-height:680px)]:hidden">{section.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2 max-md:hidden">
            {section.services.map((service) => <li key={service} className="gd-mono border border-[var(--line)] px-2.5 py-1.5 text-[10px]">{service}</li>)}
          </ul>
        </div>
      </motion.div>
      <div className="mt-12 max-md:hidden">
        <FigureHeader figure={`0${number}.1`} name={section.title} note={`${pad(slots.length)} designs`} />
      </div>
      {/* columns on wider screens; on phones a pile to swipe through, so a section takes one screen, not many */}
      <div className="max-md:hidden">
        <Gallery slots={slots} onOpen={onOpen} />
      </div>
      <DesignDeck slots={slots} onOpen={onOpen} />
    </section>
  );
}
