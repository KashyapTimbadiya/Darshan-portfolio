"use client";

import { motion, type Variants } from "motion/react";
import type { ServicePageData } from "@/lib/data";
import type { WorkCategory } from "@/lib/graphic-work";
import { scrollToCategory } from "./scroll-to-category";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const HEADER_CLEARANCE = 112; // px: just clear of the fixed menu
const intro: Variants = { hidden: {}, shown: { transition: { delayChildren: 0.2, staggerChildren: 0.1 } } };
const rise: Variants = { hidden: { opacity: 0, y: 36 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } };

/** The cover of the sheet: the big title, what this page holds, and a numbered index of its categories. */
export function GraphicHero({ data, categories }: { data: ServicePageData; categories: readonly WorkCategory[] }) {
  return (
    <motion.header className="gd-wide pb-12" style={{ paddingTop: HEADER_CLEARANCE }} variants={intro} initial="hidden" animate="shown">
      <motion.p variants={rise} className="gd-mono flex items-center gap-3 text-[11px] text-[var(--muted)]">
        <span className="border border-[var(--line)] px-2.5 py-1.5 text-[var(--fg)]">{String(categories.length).padStart(2, "0")}</span> Selected work
      </motion.p>
      <div className="mt-6 grid items-end gap-6 lg:grid-cols-[1.9fr_1fr]">
        <motion.h1 variants={rise} className="font-extrabold uppercase leading-[0.88] tracking-[-0.045em]" style={{ fontSize: "clamp(3.4rem, 10.5vw, 9.5rem)" }}>
          <span className="block">Graphic</span>
          <span className="block">Design<span aria-hidden className="ml-[0.06em] inline-block align-baseline" style={{ width: "0.17em", height: "0.17em", background: "var(--gd-accent)" }} /></span>
        </motion.h1>
        <motion.p variants={rise} className="max-w-md pb-2 text-lg leading-relaxed text-[var(--muted)]">{data.intro}</motion.p>
      </div>
      <motion.nav variants={rise} aria-label="Categories" className="mt-10 flex gap-x-8 gap-y-3 overflow-x-auto border-t border-[var(--line)] pt-5 lg:justify-between">
        {categories.map((category, i) => (
          <button key={category.id} type="button" onClick={() => scrollToCategory(category.id)} className="gd-mono group shrink-0 cursor-pointer text-[11px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]">
            <span className="mr-2 transition-colors group-hover:text-[var(--gd-accent)]">{String(i + 1).padStart(2, "0")}</span>{category.short}
          </button>
        ))}
      </motion.nav>
    </motion.header>
  );
}
