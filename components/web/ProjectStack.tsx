"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { createRef, Fragment, useCallback, useEffect, useState, type RefObject } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { pad, type WebProject } from "@/lib/web-work";
import { VisitLink } from "./ProjectInfo";

const TOP = 84; // px: where the first card rests, just under the phone's top bar
const STEP = 12; // px: how much of each covered card's top edge stays in sight

interface ProjectStackProps {
  readonly projects: readonly WebProject[];
  readonly onOpen: (index: number) => void;
  readonly bringToFront: (goTo: (index: number) => void) => void;
}

/** The phone version: each card rests under the top bar, and the next one slides up over it as a new layer. */
export function ProjectStack({ projects, onOpen, bringToFront }: ProjectStackProps) {
  // a resting card does not say where it belongs on the page, so an empty marker before each one does
  const [markers] = useState(() => projects.map(() => createRef<HTMLLIElement>()));
  const goTo = useCallback((i: number) => {
    const marker = markers[i]?.current;
    if (!marker) return;
    const offset = -(TOP + i * STEP);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(marker, { offset });
    else window.scrollTo({ top: marker.getBoundingClientRect().top + window.scrollY + offset });
  }, [markers]);
  useEffect(() => bringToFront(goTo), [bringToFront, goTo]);

  return (
    // the markers and cards are all direct children, so a card can stay put for as long as the list lasts
    <ul className="wd-wide py-8">
      {projects.map((project, i) => (
        <Fragment key={project.slug}>
          <li ref={markers[i]} aria-hidden className={i === 0 ? "h-0" : "mt-[14svh] h-0"} />
          <li className="sticky" style={{ top: TOP + i * STEP }}>
            <StackCard project={project} index={i} coveredBy={markers[i + 1]} onOpen={onOpen} />
          </li>
        </Fragment>
      ))}
    </ul>
  );
}

interface StackCardProps {
  readonly project: WebProject;
  readonly index: number;
  /** The marker of the card that slides over this one; the last card has none. */
  readonly coveredBy?: RefObject<HTMLLIElement | null>;
  readonly onOpen: (index: number) => void;
}

function StackCard({ project, index, coveredBy, onOpen }: StackCardProps) {
  return (
    <CoverFade coveredBy={coveredBy}>
      <button type="button" onClick={() => onOpen(index)} aria-label={`Watch the ${project.name} recording full screen`} className="relative block min-h-0 w-full flex-1 cursor-pointer overflow-hidden rounded-2xl bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element -- a still that fills whatever height the card has left */}
        <img src={project.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
        <span aria-hidden className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-black/55 text-white">▶</span></span>
      </button>
      <p className="wd-label mt-3 flex items-center gap-2.5 text-[10.5px] text-[var(--muted)]"><span className="font-bold text-[var(--fg)]">{pad(index + 1)}</span><span aria-hidden className="h-px w-6" style={{ background: project.accent }} />{project.kind}</p>
      <h3 className="mt-1 text-2xl font-bold leading-tight tracking-tight">{project.name}</h3>
      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">{project.blurb}</p>
      {project.role && <p className="mt-1.5 line-clamp-1 text-[13px]"><span className="text-[var(--muted)]">My part: </span><span className="font-semibold">{project.role}</span></p>}
      <ul aria-label="On this site" className="sr-only">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>
      {project.url && <div className="mt-3"><VisitLink project={project} /></div>}
    </CoverFade>
  );
}

/** The card itself. While the next one arrives it sinks back and dims, so the two read as separate layers. */
function CoverFade({ coveredBy, children }: { coveredBy?: RefObject<HTMLLIElement | null>; children: React.ReactNode }) {
  const className = "relative flex h-[min(31rem,calc(100svh_-_132px))] origin-top flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--wd-panel)] p-3.5 shadow-[0_-12px_36px_-14px_rgba(0,0,0,.55)]";
  if (!coveredBy) return <article className={className}>{children}</article>;
  return <Covered coveredBy={coveredBy} className={className}>{children}</Covered>;
}

function Covered({ coveredBy, className, children }: { coveredBy: RefObject<HTMLLIElement | null>; className: string; children: React.ReactNode }) {
  const { scrollYProgress } = useScroll({ target: coveredBy, offset: ["start end", `start ${TOP}px`] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);
  const dim = useTransform(scrollYProgress, [0.3, 1], [0, 0.45]);
  return (
    <motion.article className={className} style={{ scale }}>
      {children}
      <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
    </motion.article>
  );
}
