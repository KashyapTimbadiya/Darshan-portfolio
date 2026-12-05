"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SITE, type ServicePageData } from "@/lib/data";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { clientsOf, EDIT_TOOLS, type Reel } from "@/lib/video-work";

function Credit({ role, names }: { role: string; names: readonly { name: string; note?: string }[] }) {
  return (
    <div className="grid grid-cols-[1fr_1fr] gap-x-6 md:gap-x-10">
      <dt className="ve-mono pt-1 text-right text-[11px] uppercase tracking-[0.18em] text-white/50">{role}</dt>
      <dd className="space-y-2">
        {names.map((n) => (
          <p key={n.name} className="text-lg font-semibold leading-tight md:text-xl">
            {n.name}
            {n.note && <span className="mt-0.5 block text-[13px] font-normal leading-snug text-white/50">{n.note}</span>}
          </p>
        ))}
      </dd>
    </div>
  );
}

/**
 * The page ends the way a film does: the credits roll up a dark screen as the visitor scrolls. Everything in them
 * comes from the reels and the page data, so a new reel's client joins the list by itself.
 */
export function EndCredits({ data, reels }: { data: ServicePageData; reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // the heading is already on screen when the section arrives, and the roll stops with its last line ("Fin.")
  // in the middle of the screen, so the dark screen is never left empty
  const transform = useTransform(scrollYProgress, (v) => `translateY(calc(${12 + v * 60}svh - ${v * 100}%))`);

  const roll = (
    <dl className="mx-auto max-w-3xl space-y-12 px-6 pt-24 text-white">
      <div className="text-center">
        <p className="ve-mono text-[11px] uppercase tracking-[0.3em] text-white/50">03 — End credits</p>
        <h2 id="ve-credits-title" className="mt-4 font-extrabold uppercase leading-[0.9] tracking-[-0.04em]" style={{ fontSize: "clamp(2.6rem, 7vw, 5.6rem)" }}>Roll credits</h2>
      </div>
      <Credit role="Edited by" names={[{ name: SITE.fullName }]} />
      <Credit role="Featuring" names={reels.map((r) => ({ name: r.title, note: r.kind }))} />
      <Credit role="Clients" names={clientsOf(reels).map((name) => ({ name }))} />
      <Credit role="Studios & teams" names={data.projects.map((p) => ({ name: p.name, note: `${p.kind} — ${p.blurb}` }))} />
      <Credit role="Cut in" names={EDIT_TOOLS.map((t) => ({ name: t.name, note: t.note }))} />
      <div className="pb-2 pt-10 text-center">
        <p className="font-serif text-5xl italic md:text-6xl">Fin.</p>
        <p className="ve-mono mt-4 text-[11px] uppercase tracking-[0.25em] text-white/50">Next on the timeline: your project</p>
      </div>
    </dl>
  );

  if (reduced) return <section ref={ref} aria-labelledby="ve-credits-title" className="ve-credits pb-24">{roll}</section>;
  return (
    // a longer roll gets more scrolling, so it never rushes past
    <section ref={ref} aria-labelledby="ve-credits-title" className="ve-credits relative" style={{ height: `${200 + Math.min(reels.length, 40) * 8}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-x-0 top-0 will-change-transform" style={{ transform }}>{roll}</motion.div>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#07060b] to-transparent" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07060b] to-transparent" />
        <span aria-hidden className="ve-grain pointer-events-none absolute inset-0 opacity-60" />
      </div>
    </section>
  );
}
