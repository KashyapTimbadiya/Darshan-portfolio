"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { WorkCategory } from "@/lib/graphic-work";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { Artwork } from "../Artwork";
import { pieces } from "../pieces";

const HOLD_MS = 2800;
const VISIBLE = 2; // cards shown on each side of the front one

/** Position of card `i` relative to the front card, wrapping round the shortest way. */
function offsetFrom(i: number, front: number, count: number): number {
  const raw = (i - front + count) % count;
  return raw > count / 2 ? raw - count : raw;
}

/** Story-sized creatives standing in a curve. It turns by itself, stops while you look, and any card can be brought forward. */
export function AdCarousel({ category }: { category: WorkCategory }) {
  const cards = pieces(category.items, 7);
  const [front, setFront] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const reduced = usePrefersReducedMotion();
  const count = cards.length;

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const timer = window.setInterval(() => setFront((f) => (f + 1) % count), HOLD_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduced, count]);

  return (
    <div className="@container absolute inset-0" onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="absolute inset-0" style={{ perspective: 1300 }}>
        {cards.map((image, i) => {
          const o = offsetFrom(i, front, count);
          const far = Math.abs(o) > VISIBLE;
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => setFront(i)}
              tabIndex={far ? -1 : 0}
              aria-label={`Show creative ${i + 1} of ${count}${image ? `: ${image.alt}` : ""}`}
              aria-current={o === 0}
              className="gd-reflect absolute left-1/2 top-[9%] h-[68%] cursor-pointer overflow-hidden rounded-xl border border-[var(--line)] shadow-[0_18px_34px_rgba(0,0,0,.25)]"
              style={{ aspectRatio: "9 / 16", zIndex: 10 - Math.abs(o), pointerEvents: far ? "none" : "auto" }}
              initial={false}
              animate={{ x: `calc(-50% + ${o * 108}%)`, rotateY: o * -17, z: -Math.abs(o) * 90, opacity: far ? 0 : 1 - Math.abs(o) * 0.14 }}
              transition={{ duration: reduced ? 0 : 0.75, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Artwork image={image} index={i} label={category.short} sizes="220px" />
            </motion.button>
          );
        })}
      </div>
      <div className="absolute bottom-3 left-3 z-20">
        <p className="gd-mono rounded-sm bg-[var(--bg)]/85 px-2.5 py-1 text-[10px] text-[var(--muted)]">{cards[front]?.caption ?? "Creative"} / {front + 1} of {count}</p>
      </div>
    </div>
  );
}
