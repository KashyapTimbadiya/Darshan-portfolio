"use client";

import { playSound } from "@/lib/sound/engine";
import { motion, useAnimationFrame, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { Piece } from "./Piece";
import type { OpenSlot, Slot } from "./types";

const CARDS = 16; // 22.5 degrees apart, so each card tucks slightly under its neighbour (the rows show every design)

// The wheel's proportions, measured from the reference, as fractions of the outer ring's radius.
const RING = {
  ofWidth: 0.305, // outer radius compared with the page width on large screens
  cardHeight: 0.52, // tall 9:16 cards
  cardCentre: 0.735, // distance from the hub to the middle of a card
  inner: 0.48, // the dashed ring the cards stand on
} as const;
const TOP_ROOM = 18; // px above the outer ring
const SPIN_DEG_PER_S = 4;
const DRAG_DEG_PER_PX = 0.18;
const DRAG_SLOP = 6; // px: less than this is a click on a card, not a drag

/** The designs fanned around half a wheel. Drag it to spin; the figure in the middle counts the designs. */
export function ArcWheel({ slots, total, still, onOpen }: { slots: readonly Slot[]; total: number; still: boolean; onOpen: OpenSlot }) {
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  const reduced = usePrefersReducedMotion();
  const turn = useMotionValue(0);
  const rotate = useTransform(turn, (v) => `rotate(${v}deg)`);
  const degrees = useTransform(turn, (v) => `${Math.round(((v % 360) + 360) % 360)}°`); // updates without re-rendering
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);
  const notch = useRef<number | null>(null);
  const [focused, setFocused] = useState(false);
  const inView = useInView(area);
  // an even spread of the designs, so no design sits next to itself where the wheel joins up
  const cards = Array.from({ length: CARDS }, (_, i) => slots[Math.floor((i * slots.length) / CARDS) % slots.length]);
  const firstCardOf = (i: number) => cards.indexOf(cards[i]) === i;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (area.current) observer.observe(area.current);
    return () => observer.disconnect();
  }, []);
  useAnimationFrame((_, delta) => { if (!reduced && !still && !focused && inView && !drag.current) turn.set(turn.get() + (SPIN_DEG_PER_S * delta) / 1000); });

  // large screens follow the reference's proportion; small ones let the wheel fill more of the width
  const ceiling = typeof window === "undefined" ? 640 : Math.max(300, window.innerHeight * 0.74);
  const radius = Math.min(ceiling, Math.max(width * RING.ofWidth, Math.min(width * 0.52, 320)));
  const cardHeight = radius * RING.cardHeight;
  const cardWidth = (cardHeight * 4) / 5;
  const reach = radius * RING.cardCentre;
  const hub = radius + TOP_ROOM; // the hub sits at the bottom edge: only the upper half of the wheel shows

  return (
    <div
      ref={area}
      className="relative mt-8 cursor-grab touch-pan-y select-none overflow-clip active:cursor-grabbing" // "clip": focusing a card must not scroll the box
      style={{ height: hub, maskImage: "linear-gradient(#000 82%, transparent)" }}
      onPointerDown={(e) => { notch.current = null; if (e.button === 0) drag.current = { x: e.clientX, from: turn.get(), moved: false }; }}
      onDragStart={(e) => e.preventDefault()}
      onPointerLeave={() => { if (drag.current && !drag.current.moved) drag.current = null; }}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        if (!(e.buttons & 1)) { drag.current = null; return; } // the button was released somewhere we did not hear it
        if (!d.moved && Math.abs(e.clientX - d.x) < DRAG_SLOP) return;
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        turn.set(d.from + (e.clientX - d.x) * DRAG_DEG_PER_PX);
        // a ratchet tick each time the next card comes round, only while it is being dragged
        const at = Math.floor(turn.get() / (360 / CARDS));
        if (notch.current !== null && at !== notch.current) playSound("detent");
        notch.current = at;
      }}
      onPointerUp={() => { window.setTimeout(() => { drag.current = null; }, 0); }}
      onPointerCancel={() => { drag.current = null; }}
      onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } }}
    >
      {[1, RING.inner].map((s) => <span key={s} aria-hidden className="absolute left-1/2 -translate-x-1/2 rounded-full border border-dashed border-[var(--line)]" style={{ width: radius * 2 * s, height: radius * 2 * s, top: hub - radius * s }} />)}
      <motion.div className="absolute left-1/2" style={{ top: hub, transform: rotate }}>
        {cards.map((slot, i) => (
          // every card is placed above the hub and then turned about it
          <div key={i} className="absolute" style={{ width: cardWidth, left: -cardWidth / 2, top: -reach - cardHeight / 2, transformOrigin: `${cardWidth / 2}px ${reach + cardHeight / 2}px`, transform: `rotate(${(360 / cards.length) * i}deg)` }}>
            {/* a keyboard user's card is turned to the top, where it can be seen */}
            <Piece slot={slot} onOpen={onOpen} hidden={!firstCardOf(i)} className="w-full" sizes="220px" onFocus={() => { if (!drag.current) turn.set(-(360 / cards.length) * i); }} />
          </div>
        ))}
      </motion.div>
      {/* the readout sits inside the inner ring */}
      <motion.p aria-hidden className="gd-mono pointer-events-none absolute inset-x-0 -translate-y-1/2 text-center text-[11px] text-[var(--gd-accent)]" data-degrees style={{ top: hub - radius * 0.4 }}>{degrees}</motion.p>
      <p className="pointer-events-none absolute inset-x-0 -translate-y-1/2 text-center font-extrabold leading-none tracking-[-0.05em]" style={{ top: hub - radius * 0.29, fontSize: radius * 0.17 }}>{total}<span aria-hidden className="ml-1 inline-block" style={{ width: "0.14em", height: "0.14em", background: "var(--gd-accent)" }} /></p>
      <p className="gd-mono pointer-events-none absolute inset-x-0 -translate-y-1/2 text-center" style={{ top: hub - radius * 0.19, fontSize: Math.max(8, radius * 0.02) }}><span className="text-[var(--muted)]">Designs · drag to spin</span></p>
    </div>
  );
}
