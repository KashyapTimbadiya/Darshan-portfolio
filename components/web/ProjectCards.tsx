"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { pad, type WebProject } from "@/lib/web-work";
import { VisitLink } from "./ProjectInfo";

interface ProjectCardsProps {
  readonly projects: readonly WebProject[];
  readonly onOpen: (index: number) => void;
  readonly bringToFront: (goTo: (index: number) => void) => void;
}

/** The calm version, for reduced motion and screens too small for the laptop: one card each, nothing playing. */
export function ProjectCards({ projects, onOpen, bringToFront }: ProjectCardsProps) {
  const cards = useRef<(HTMLElement | null)[]>([]);
  const goTo = useCallback((i: number) => {
    const card = cards.current[i];
    if (!card) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(card, { offset: -92 });
    else card.scrollIntoView({ block: "start" });
  }, []);
  useEffect(() => bringToFront(goTo), [bringToFront, goTo]);

  return (
    <ul className="wd-wide mx-auto grid max-w-[1240px] gap-8 py-10 md:grid-cols-2">
      {projects.map((project, i) => (
        <li key={project.slug} ref={(el) => { cards.current[i] = el; }}>
          {/* the list item stays still, so scrolling to it lands exactly; what is inside rises */}
          <motion.div className="h-full" initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.7 }}>
          <article className="h-full overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--wd-panel)] p-4 shadow-xl">
            <button type="button" onClick={() => onOpen(i)} aria-label={`Watch the ${project.name} recording full screen`} className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed 16:10 still */}
              <img src={project.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span aria-hidden className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-black/55 text-white">▶</span></span>
            </button>
            <p className="wd-label mt-4 text-[11px] text-[var(--muted)]"><span className="font-bold text-[var(--fg)]">{pad(i + 1)}</span> · {project.kind}</p>
            <h3 className="mt-1 text-2xl font-bold tracking-tight">{project.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{project.blurb}</p>
            {project.role && <p className="mt-2 text-sm"><span className="text-[var(--muted)]">My part: </span><span className="font-semibold">{project.role}</span></p>}
            <ul aria-label="On this site" className="mt-4 flex flex-wrap gap-2">{project.features.map((f) => <li key={f} className="rounded-full border border-[var(--line)] px-3 py-1 text-xs">{f}</li>)}</ul>
            <div className="mt-4"><VisitLink project={project} /></div>
          </article>
          </motion.div>
        </li>
      ))}
    </ul>
  );
}
