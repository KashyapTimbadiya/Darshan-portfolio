"use client";

import { motion, useInView, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { Piece } from "./Piece";
import { useRowsDrive } from "./use-rows-drive";
import { fillTo, type OpenSlot, type Slot } from "./types";

const PER_ROW = 16; // enough tall cards to be wider than a large screen
const CARD_HEIGHT = "clamp(250px, 40vh, 520px)"; // both rows fit on one screen

interface RowProps {
  readonly designs: readonly Slot[];
  readonly travelled: MotionValue<number>;
  readonly direction: "left" | "right";
  readonly onOpen: OpenSlot;
}

/** One endless row. Its cards are printed twice; wrapping by exactly one copy makes the loop seamless. */
function Row({ designs, travelled, direction, onOpen }: RowProps) {
  const track = useRef<HTMLDivElement>(null);
  const [copyWidth, setCopyWidth] = useState(0);
  const run = fillTo(designs, PER_ROW);
  const x = useTransform(travelled, (px) => {
    if (copyWidth <= 0) return 0;
    const along = px % copyWidth;
    return direction === "left" ? -along : along - copyWidth;
  });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setCopyWidth(element.scrollWidth / 2));
    observer.observe(element);
    return () => observer.disconnect();
  }, [run.length]);

  return (
    <div
      className="gd-marquee"
      // keyboard: the row stops (see graphic.css) and brings the focused design into view
      onKeyUp={(e) => {
        if (e.key !== "Tab") return;
        e.currentTarget.dataset.tabbing = "true";
        const focused = e.target as HTMLElement;
        window.requestAnimationFrame(() => focused.scrollIntoView({ block: "nearest", inline: "center" }));
      }}
      onPointerDown={(e) => { delete e.currentTarget.dataset.tabbing; e.currentTarget.scrollLeft = 0; }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { delete e.currentTarget.dataset.tabbing; e.currentTarget.scrollLeft = 0; } }}
    >
      <motion.div ref={track} className="gd-marquee-track flex w-max" style={{ x }}>
        {[0, 1].map((copy) => run.map((slot, i) => (
          <Piece key={`${copy}-${i}`} slot={slot} onOpen={onOpen} hidden={copy === 1 || i >= designs.length} className="mr-[15px] shrink-0" style={{ height: CARD_HEIGHT, aspectRatio: "9 / 16" }} sizes="300px" />
        )))}
      </motion.div>
    </div>
  );
}

/**
 * Two endless rows: the top one travels right to left, the bottom one left to right, always at the same speed.
 * Scrolling the page hurries both along. They only hold still while someone is tabbing through one.
 */
export function MarqueeRows({ slots, scrollY, still, onOpen }: { slots: readonly Slot[]; scrollY: MotionValue<number>; still: boolean; onOpen: OpenSlot }) {
  const area = useRef<HTMLDivElement>(null);
  const inView = useInView(area);
  const reduced = usePrefersReducedMotion();
  const travelled = useRowsDrive(scrollY, still || reduced || !inView);
  const half = Math.ceil(slots.length / 2);
  // with only a few designs both rows use them all, the second starting part way along
  const rows = slots.length >= 8 ? [slots.slice(0, half), slots.slice(half)] : [slots, [...slots.slice(half), ...slots.slice(0, half)]];

  return (
    <div ref={area} className="mt-12 flex flex-col pb-10" style={{ gap: "clamp(28px, 6vh, 64px)", maskImage: "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)" }}>
      <Row designs={rows[0]} travelled={travelled} direction="left" onOpen={onOpen} />
      <Row designs={rows[1]} travelled={travelled} direction="right" onOpen={onOpen} />
    </div>
  );
}
