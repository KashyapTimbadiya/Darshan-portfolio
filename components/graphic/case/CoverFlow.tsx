"use client";

import { playSound } from "@/lib/sound/engine";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { motion, useInView } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Artwork } from "../Artwork";
import type { OpenSlot, Slot } from "./types";

const REACH = 3; // how many cards are drawn on each side of the middle one
const AUTO_MS = 2600;
const SWIPE_PX = 50;
const SPRING = { type: "spring", stiffness: 110, damping: 21, mass: 0.8 } as const;
const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * A section's designs as one 3D carousel that fits a single screen, however many there are. It turns by
 * itself until it is touched. Drag, swipe, use the arrow keys, the buttons or the slider to move; click a
 * side card to bring it to the middle, and the middle one to see it whole.
 */
export function CoverFlow({ slots, onOpen, label }: { slots: readonly Slot[]; onOpen: OpenSlot; label: string }) {
  const n = slots.length;
  const [at, setAt] = useState(0);
  const [size, setSize] = useState({ w: 1100, h: 520 });
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; moved: boolean } | null>(null);
  const inView = useInView(stage, { margin: "-15% 0px" });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const go = useCallback((to: number, byVisitor = true) => {
    if (byVisitor) { setTouched(true); playSound("slide", { pitch: to > 0 ? 3 : 0 }); }
    setAt(((to % n) + n) % n);
  }, [n]);

  useEffect(() => {
    if (!inView || paused || touched || reduced) return;
    const timer = window.setInterval(() => setAt((i) => (i + 1) % n), AUTO_MS);
    return () => window.clearInterval(timer);
  }, [inView, paused, touched, reduced, n]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); }
  };
  const down = (e: PointerEvent) => { press.current = { x: e.clientX, moved: false }; };
  const move = (e: PointerEvent) => { if (press.current && Math.abs(e.clientX - press.current.x) > 8) press.current.moved = true; };
  const up = (e: PointerEvent) => {
    const start = press.current;
    if (start && Math.abs(e.clientX - start.x) > SWIPE_PX) go(at + (e.clientX < start.x ? 1 : -1));
  };

  const cardH = size.h * 0.88; // the height of an upright card; a wide banner is held to 60% of the stage width instead
  const ratio = (slot: Slot) => slot.image.width / slot.image.height;
  const widthOf = (slot: Slot) => Math.min(cardH * ratio(slot), size.w * 0.6);
  // cards beside the middle one are drawn smaller (and a wide banner smaller still), so only the middle one is full size
  const sideWidthOf = (slot: Slot) => Math.min(cardH * 0.7 * ratio(slot), size.w * 0.26);
  const middleW = widthOf(slots[at]);

  return (
    <div className="gd-wide mt-6" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label}, ${n} designs`}
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        className="relative cursor-grab select-none overflow-hidden outline-none active:cursor-grabbing focus-visible:outline-1 focus-visible:outline-[var(--gd-accent)]"
        style={{ height: "clamp(340px, 58vh, 560px)", perspective: 1700, touchAction: "pan-y" }}
      >
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--gd-accent)] opacity-[0.13] blur-[90px]" />
        {slots.map((slot, i) => {
          let d = i - at;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const away = Math.abs(d);
          const side = Math.sign(d);
          const w = d === 0 ? widthOf(slot) : sideWidthOf(slot);
          const x = d === 0 ? 0 : side * (middleW / 2 + w * 0.3 + (away - 1) * cardH * 0.15);
          const shown = away <= REACH;
          return (
            <motion.button
              key={slot.image.src}
              type="button"
              tabIndex={d === 0 ? 0 : -1}
              aria-label={d === 0 ? `View ${slot.image.alt}` : `Bring forward ${slot.image.alt}`}
              aria-hidden={!shown}
              data-sound="none"
              onClick={() => {
                if (press.current?.moved) return;
                if (d === 0) onOpen(slot);
                else go(at + d);
              }}
              initial={false}
              animate={{ x, rotateY: d === 0 ? 0 : -side * 34, scale: d === 0 ? 1 : 1 - (away - 1) * 0.1, opacity: shown ? 1 - Math.max(0, away - 1) * 0.22 : 0 }}
              transition={SPRING}
              className={`absolute overflow-hidden rounded-[14px] bg-[var(--card)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.65)] ${d === 0 ? "cursor-zoom-in outline outline-1 outline-offset-4 outline-[var(--gd-accent)]" : ""}`}
              style={{ left: "50%", top: "50%", width: w, height: w / ratio(slot), marginLeft: -w / 2, marginTop: -w / ratio(slot) / 2, zIndex: 50 - away, pointerEvents: shown ? "auto" : "none", transformPerspective: 1500 }}
            >
              <Artwork image={slot.image} sizes="(min-width: 1024px) 34vw, 60vw" fit="cover" />
              {d !== 0 && <span aria-hidden className="absolute inset-0 bg-black" style={{ opacity: Math.min(0.55, away * 0.18) }} />}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <button type="button" onClick={() => go(at - 1)} aria-label="Previous design" className="btn cursor-pointer">←</button>
        <input type="range" min={0} max={n - 1} value={at} onChange={(e) => go(Number(e.target.value))} aria-label={`${label}: choose a design`} className="h-1 min-w-0 flex-1 cursor-pointer accent-[var(--gd-accent)]" />
        <button type="button" onClick={() => go(at + 1)} aria-label="Next design" className="btn cursor-pointer">→</button>
      </div>
      <p aria-live="polite" className="gd-mono mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[10.5px] text-[var(--muted)]">
        <span><b className="text-[var(--gd-accent)]">{pad(at + 1)}</b> / {pad(n)} — {slots[at].image.caption}</span>
        <span>{touched || reduced ? "Drag, use the slider, or click the middle one to enlarge" : "Turning by itself — touch to take over"}</span>
      </p>
    </div>
  );
}
