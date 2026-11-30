"use client";

import { motion } from "motion/react";
import { useLayoutEffect, useState, type ComponentType } from "react";
import type { Display, WorkCategory } from "@/lib/graphic-work";
import { CaseStudyView } from "./case/CaseStudyView";
import { CaseViewer } from "./CaseViewer";
import { scrollToCategory } from "./scroll-to-category";
import { AdCarousel } from "./visuals/AdCarousel";
import { BrandBoard } from "./visuals/BrandBoard";
import { CompanyShelf } from "./visuals/CompanyShelf";
import { ContactSheet } from "./visuals/ContactSheet";
import { PosterLine } from "./visuals/PosterLine";

const DISPLAYS: Record<Display, ComponentType<{ category: WorkCategory }>> = {
  board: BrandBoard, carousel: AdCarousel, line: PosterLine, companies: CompanyShelf, sheet: ContactSheet,
};
const EASE = [0.2, 0.8, 0.2, 1] as const;
const AFTER_CLOSE_MS = 80; // the viewer must let go of the page before we scroll it
const pad = (n: number): string => String(n).padStart(2, "0");

/** One category: its story on one side, its figure on the other, swapping sides each time. */
export function CategorySection({ category, index, count, next }: { category: WorkCategory; index: number; count: number; next: WorkCategory }) {
  const [open, setOpen] = useState(false);
  // leaving the page (even one the browser keeps for Back) closes the gallery
  useLayoutEffect(() => () => setOpen(false), []);
  const Visual = DISPLAYS[category.display];
  const study = category.caseStudy;
  const flip = index % 2 === 1; // even ones have the figure on the right

  return (
    <section id={`gd-${category.id}`} data-gd-index={index} aria-labelledby={`gd-${category.id}-title`} className="relative scroll-mt-20 border-t border-[var(--line)] py-16 lg:flex lg:min-h-[92vh] lg:items-center lg:py-20">
      <div className={`gd-wide grid items-center gap-10 lg:gap-14 ${flip ? "lg:grid-cols-[minmax(0,1fr)_clamp(300px,24vw,430px)]" : "lg:grid-cols-[clamp(300px,24vw,430px)_minmax(0,1fr)]"}`}>
        <motion.div className={flip ? "lg:order-2" : undefined} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8, ease: EASE }}>
          <p className="gd-mono text-[11px]"><b>{pad(index + 1)}</b> <span className="text-[var(--muted)]">/ {pad(count)}</span></p>
          <h2 id={`gd-${category.id}-title`} className="mt-4 font-extrabold uppercase leading-[0.92] tracking-[-0.035em]" style={{ fontSize: "clamp(2.3rem, 3.7vw, 3.4rem)" }}>
            {category.title.map((line) => <span key={line} className="block">{line}</span>)}
          </h2>
          <dl className="gd-mono mt-6 grid grid-cols-[6.2rem_1fr] gap-y-2.5 border-t border-[var(--line)] pt-5 text-[10.5px]">
            <dt className="text-[var(--muted)]">Type</dt><dd className="font-bold">{category.type}</dd>
            <dt className="text-[var(--muted)]">Services</dt><dd className="font-bold leading-relaxed">{category.services.join(", ")}</dd>
          </dl>
          <p className="mt-5 max-w-md leading-relaxed text-[var(--muted)]">{category.description}</p>
          <button type="button" onClick={() => setOpen(true)} className="gd-mono group mt-7 inline-flex cursor-pointer items-center gap-3 border border-[var(--line)] px-5 py-3.5 text-[11px] font-bold transition-colors hover:border-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]">
            {study ? "View case" : "View all"} <span className="sr-only">{category.title.join(" ")}</span><span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </motion.div>

        <motion.figure className={`relative min-w-0 ${flip ? "lg:order-1" : ""}`} initial={{ opacity: 0, y: 50, rotate: flip ? -1 : 1 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.95, ease: EASE }}>
          <figcaption className="gd-mono mb-3 text-[10.5px] text-[var(--muted)]">Fig. {pad(index + 1)} — {category.title.join(" ")}</figcaption>
          <div className={`gd-stage relative h-[440px] overflow-hidden sm:h-[520px] lg:h-[min(70vh,780px)] ${study ? "cursor-pointer" : ""}`} onClick={study ? () => setOpen(true) : undefined}>
            <Visual category={category} />
            {/* the whole figure opens the case; the "View case" button does the same from the keyboard */}
            {study && <span aria-hidden className="gd-mono pointer-events-none absolute right-4 top-4 z-30 flex items-center gap-2 bg-[var(--fg)] px-3 py-2 text-[10px] font-bold text-[var(--bg)]"><i className="h-1.5 w-1.5 bg-[var(--gd-accent)]" />Open →</span>}
          </div>
        </motion.figure>
      </div>
      {open && (study
        ? <CaseStudyView category={category} study={study} nextName={next.title.join(" ")} onClose={() => setOpen(false)} onNext={() => window.setTimeout(() => scrollToCategory(next.id), AFTER_CLOSE_MS)} />
        : <CaseViewer category={category} onClose={() => setOpen(false)} />)}
    </section>
  );
}
