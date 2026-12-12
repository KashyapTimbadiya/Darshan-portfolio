"use client";

import { motion } from "motion/react";
import { HoverLetters } from "../fx/HoverLetters";
import { BROCHURES, type WorkImage } from "@/lib/graphic-work";
import { Flipbook } from "./Flipbook";

const pad = (n: number): string => String(n).padStart(2, "0");
const EASE = [0.2, 0.8, 0.2, 1] as const;

export type OpenPages = (images: readonly WorkImage[], start: number) => void;

/** The Brochures section: every brochure is its own closed book on the desk, ready to be opened. */
export function BrochureSection({ number, onOpen }: { number: number; onOpen: OpenPages }) {
  return (
    <section id="gd-brochures" data-section="brochures" aria-labelledby="gd-brochures-title" className="gd-grid-bg relative scroll-mt-32 pb-10 pt-12 max-md:pb-6 max-md:pt-8 md:pt-16">
      <motion.div className="gd-wide grid items-end gap-6 max-md:gap-3 lg:grid-cols-[1.4fr_1fr] lg:gap-16" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.85, ease: EASE }}>
        <div>
          <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{pad(number)} — Brochures</p>
          <h2 id="gd-brochures-title" className="mt-4 font-extrabold uppercase leading-[0.92] tracking-[-0.04em] max-md:mt-2 max-md:!text-[1.65rem] max-md:leading-none" style={{ fontSize: "clamp(2rem, 4.2vw, 4.2rem)" }}><HoverLetters text="Pages worth turning" /></h2>
        </div>
        <p className="max-w-md leading-relaxed text-[var(--muted)] max-md:text-sm">Real brochures, laid out for print. Each one lies closed like a real book. Lift a corner with the mouse or your finger and drag the page over: it curls as it turns. You can also enlarge any spread or download the PDF.</p>
      </motion.div>

      {BROCHURES.map((brochure, i) => (
        <article key={brochure.id} aria-label={brochure.title} className="mt-12 max-md:mt-8">
          <div className="gd-wide text-center">
            <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{pad(i + 1)} — {brochure.kind}</p>
            <h3 className="mt-2 text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">{brochure.title}</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">{brochure.description}</p>
          </div>
          <Flipbook brochure={brochure} onOpen={onOpen} />
        </article>
      ))}
    </section>
  );
}
