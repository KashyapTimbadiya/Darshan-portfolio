"use client";

import { HoverLetters } from "../fx/HoverLetters";
import { motion, type Variants } from "motion/react";
import { DOORS, type ServicePageData } from "@/lib/data";
import type { Reel } from "@/lib/video-work";
import { HeroFan } from "./HeroFan";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const HEADER_CLEARANCE = 112; // px: just clear of the fixed menu
// starts just as the doorway light clears
const intro: Variants = { hidden: {}, shown: { transition: { delayChildren: 0.2, staggerChildren: 0.09 } } };
const rise: Variants = { hidden: { opacity: 0, y: 36 }, shown: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } } };

/** The cover: the title, what is offered, and a first look at the reels. */
export function VideoHero({ data, reels }: { data: ServicePageData; reels: readonly Reel[] }) {
  const points = DOORS.find((d) => d.href === `/${data.slug}`)?.points ?? [];
  const samplesOnly = reels.every((reel) => !reel.src);
  return (
    <motion.header className="ve-wide pb-14" style={{ paddingTop: HEADER_CLEARANCE }} variants={intro} initial="hidden" animate="shown">
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <motion.p variants={rise} className="ve-label flex items-center gap-2.5 text-[11px] text-[var(--muted)]">
            <span aria-hidden className="h-2 w-2 rounded-full bg-[#d9503f] motion-safe:animate-pulse" /> Promos, reels &amp; sports edits
          </motion.p>
          <motion.h1 variants={rise} className="mt-5 font-extrabold uppercase leading-[0.9] tracking-[-0.045em]" style={{ fontSize: "clamp(3.6rem, 9vw, 8.5rem)" }}>
            <span className="block"><HoverLetters text="Video" /></span>
            <span className="block"><HoverLetters text="Editing" from={5} /><span aria-hidden className="ml-[0.06em] inline-block align-baseline" style={{ width: "0.17em", height: "0.17em", background: "var(--ve-accent)" }} /></span>
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{data.intro}</motion.p>
          <motion.ul variants={intro} aria-label="What is included" className="mt-8 flex max-w-2xl flex-wrap gap-2.5">
            {points.map((point) => (
              <motion.li key={point} variants={rise} className="flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--ve-panel)] py-2 pl-2.5 pr-4 text-sm">
                <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--ve-accent)] text-[10px] text-[#10120f]">✓</span>{point}
              </motion.li>
            ))}
          </motion.ul>
        </div>
        {/* outside the fading blocks: a fading parent would flatten the 3D */}
        <HeroFan reels={reels} />
      </div>
      {reels.length > 0 && (
        <motion.p variants={rise} className="ve-label mt-10 text-center text-[11px] text-[var(--muted)]">
          Explore the reels below <span aria-hidden>↓</span>{samplesOnly && " · sample frames until the videos are added"}
        </motion.p>
      )}
    </motion.header>
  );
}
