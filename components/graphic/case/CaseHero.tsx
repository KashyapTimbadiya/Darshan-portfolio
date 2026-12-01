"use client";

import { HoverLetters } from "../../fx/HoverLetters";
import { playSound } from "@/lib/sound/engine";
import { motion, useInView, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { HoldHint } from "./HoldHint";
import { useHold } from "./use-hold";
import { useWallDrive } from "./use-wall-drive";
import { SIDE, WallCard, wallOffset } from "./WallCard";
import { fillTo, type OpenSlot, type Slot } from "./types";

// Scrolling down, the words travel up faster than the page and the wall lags behind it, so the title
// rides up across the designs. These are extra pixels moved per pixel scrolled.
// (the more the title lifts, the wider the gap it leaves above the text that follows)
const TITLE_LIFT = 0.3;
const LABEL_LIFT = 0.45;
const WALL_LAG = 0.38;
// held: the cards grow to this share of the screen's height, centred just above the middle
const HELD_HEIGHT = 0.76;
const HELD_CENTRE = 0.48;
const ZOOM = { type: "spring", stiffness: 150, damping: 24, mass: 0.7 } as const;

interface CaseHeroProps {
  readonly slots: readonly Slot[];
  readonly title: string;
  readonly label: string;
  readonly still: boolean;
  readonly scrollY: MotionValue<number>; // the page's position, for the title and parallax
  readonly wallInput: MotionValue<number>; // all scrolling, including pushes past the top, for the wall
  readonly onOpen: OpenSlot;
  readonly onHold: (holding: boolean) => void;
}

/** The opening spread: a curved wall of designs driven by your scroll, with the category name set huge across it. */
export function CaseHero({ slots, title, label, still, scrollY, wallInput, onOpen, onHold }: CaseHeroProps) {
  const wall = fillTo(slots, SIDE * 2 + 3);
  const [front, setFront] = useState(0); // the card nearest the middle; changes only when a new one arrives
  // held only while someone is tabbing through the wall: a click (or closing an enlarged design) never freezes it
  const [tabbing, setTabbing] = useState(false);
  const header = useRef<HTMLElement>(null);
  const wallBox = useRef<HTMLDivElement>(null);
  const inView = useInView(header);
  const reduced = usePrefersReducedMotion();
  // cards are 4:5, as tall as the wall, and placed 106% of their width apart
  const cardSpacing = () => (wallBox.current?.offsetHeight || 500) * 0.8 * 1.06;
  const { holding, handlers } = useHold(!reduced && !still);
  const [zoom, setZoom] = useState({ scale: 1, y: 0 });
  useEffect(() => { onHold(holding); }, [holding, onHold]);
  const wasHolding = useRef(false);
  useEffect(() => {
    if (holding !== wasHolding.current) playSound(holding ? "zoomIn" : "zoomOut");
    wasHolding.current = holding;
  }, [holding]);
  const position = useWallDrive({ scrollY: wallInput, cardSpacing, stopped: reduced || still || tabbing || !inView, held: holding });
  // worked out as the press starts, from the wall's resting place (its layout, not its current zoom), so the
  // zoom lands the same wherever you have scrolled to, even if you press again while it is still shrinking
  const measureZoom = () => {
    const box = wallBox.current, parent = box?.offsetParent;
    if (!box || !parent || holding) return;
    const centre = parent.getBoundingClientRect().top + box.offsetTop + box.offsetHeight / 2;
    setZoom({ scale: Math.max(1, (window.innerHeight * HELD_HEIGHT) / box.offsetHeight), y: window.innerHeight * HELD_CENTRE - centre });
  };
  const pointerX = useMotionValue(0), pointerY = useMotionValue(0);
  const [pointing, setPointing] = useState(false); // a mouse is over the wall
  useMotionValueEvent(position, "change", (p) => setFront(((Math.round(p) % wall.length) + wall.length) % wall.length));

  const lift = (per: number) => (y: number) => (reduced ? 0 : -y * per);
  const titleY = useTransform(scrollY, lift(TITLE_LIFT));
  const labelY = useTransform(scrollY, lift(LABEL_LIFT));
  const wallY = useTransform(scrollY, (y) => (reduced ? 0 : y * WALL_LAG));
  const height = () => header.current?.offsetHeight || 900;
  const titleFade = useTransform(scrollY, (y) => 1 - Math.min(1, Math.max(0, (y / height() - 0.45) / 0.4)));
  const labelFade = useTransform(scrollY, (y) => 1 - Math.min(1, Math.max(0, (y / height() - 0.2) / 0.3)));

  // the wall repeats designs: offer keyboards only the copy of each that is nearest the middle
  const nearest = new Map<number, number>();
  wall.forEach((slot, i) => { const best = nearest.get(slot.index); if (best === undefined || Math.abs(wallOffset(i, front, wall.length)) < Math.abs(wallOffset(best, front, wall.length))) nearest.set(slot.index, i); });

  return (
    <header ref={header} className="relative overflow-hidden" style={{ minHeight: "88dvh", background: "radial-gradient(80% 55% at 50% 30%, color-mix(in srgb, var(--gd-accent) 18%, transparent), transparent)" }}>
      <motion.div className="absolute inset-0" style={{ y: wallY }}>
        <motion.div
          ref={wallBox}
          className="absolute inset-x-0 top-[12%] h-[56%] cursor-pointer select-none [-webkit-touch-callout:none]"
          style={{ perspective: 1600 }}
          initial={false}
          animate={holding ? zoom : { scale: 1, y: 0 }}
          transition={ZOOM}
          {...handlers}
          onPointerDown={(e) => { setTabbing(false); measureZoom(); handlers.onPointerDown(e); }}
          onPointerMove={(e) => {
            handlers.onPointerMove(e);
            const area = header.current?.getBoundingClientRect();
            if (!area || e.pointerType !== "mouse") return;
            pointerX.set(e.clientX - area.left + 14);
            pointerY.set(e.clientY - area.top + 14);
            if (!pointing) setPointing(true);
          }}
          onPointerLeave={() => setPointing(false)}
          onKeyUp={(e) => { if (e.key === "Tab") setTabbing(true); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setTabbing(false); }}
        >
          {wall.map((slot, i) => (
            <WallCard key={i} i={i} count={wall.length} position={position} slot={slot} reachable={nearest.get(slot.index) === i && Math.abs(wallOffset(i, front, wall.length)) <= SIDE} onOpen={onOpen} />
          ))}
        </motion.div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] transition-opacity duration-500" style={{ background: "linear-gradient(transparent, var(--bg) 68%)", opacity: holding ? 0 : 1 }} />
      </motion.div>

      <div className="gd-wide pointer-events-none absolute inset-x-0 bottom-[5%] transition-opacity duration-300" style={{ opacity: holding ? 0 : 1 }}>
        <motion.div style={{ y: labelY, opacity: labelFade }}>
          <motion.p className="gd-mono inline-block rounded-sm bg-[var(--bg)]/85 px-2.5 py-1.5 text-[11px] text-[var(--gd-accent)]" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }}>Fig. 00 — {label}</motion.p>
        </motion.div>
        {/* the counter shares the title's line (their baselines meet) and travels with it; on phones it wraps under */}
        <motion.div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3" style={{ y: titleY, opacity: titleFade }}>
          {/* the soft halo in the page colour keeps the letters clear of whatever design is behind them */}
          <motion.h1 className="gd-case-title mt-3 font-extrabold uppercase leading-[0.88] tracking-[-0.045em]" style={{ textShadow: "0 0 34px color-mix(in srgb, var(--bg) 70%, transparent)" }} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}><HoverLetters text={title} /></motion.h1>
          <p className="gd-mono ml-auto whitespace-nowrap rounded-sm bg-[var(--bg)]/85 px-2.5 py-1.5 text-[10px] tabular-nums text-[var(--muted)]">{wall[front]?.image.caption} · {(front % slots.length) + 1} of {slots.length}</p>
        </motion.div>
      </div>
      <HoldHint x={pointerX} y={pointerY} shown={(pointing || holding) && !reduced} holding={holding} />
    </header>
  );
}
