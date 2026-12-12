"use client";

import { playSound } from "@/lib/sound/engine";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { AnimatePresence, motion, useIsPresent, type PanInfo, type Variants } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Artwork } from "../Artwork";
import type { OpenSlot, Slot } from "./types";

const SWIPE_PX = 60;
const FLICK_SPEED = 450; // px a second: a quick flick counts even when it is short
const TAP_SLACK_PX = 10; // a finger may drift this far and still be tapping
const IN_PILE = 3; // how many cards are drawn: the top one and those peeking from under it
const CORNERS = ["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-bottom-1.5 -left-1.5", "-bottom-1.5 -right-1.5"];

// how a card lies at each depth of the pile
const LIE = [
  { x: "0%", y: 0, rotate: 0, scale: 1, opacity: 1 },
  { x: "4%", y: 10, rotate: 5, scale: 0.9, opacity: 1 },
  { x: "-4%", y: 18, rotate: -6, scale: 0.84, opacity: 1 },
];
const AWAY = { x: "-125%", y: 24, rotate: -20, scale: 0.96, opacity: 0 }; // thrown off to the left

// `way` is 1 going to the next design and -1 going back to the one before
const card: Variants = {
  enter: ({ way, depth }: { way: number; depth: number }) => (way < 0 && depth === 0 ? AWAY : { ...LIE[depth], scale: 0.76, opacity: 0 }),
  lie: ({ depth }: { depth: number }) => ({ ...LIE[depth], zIndex: IN_PILE - depth }),
  leave: (way: number) => (way > 0 ? { ...AWAY, zIndex: IN_PILE + 1 } : { opacity: 0, scale: 0.76, zIndex: 0 }),
};

const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * The phone version of a section's gallery: its designs lie in a loose pile, each in its own shape. Swipe the
 * top one away for the next, swipe the other way to bring it back, tap it to see it whole.
 */
export function DesignDeck({ slots, onOpen }: { slots: readonly Slot[]; onOpen: OpenSlot }) {
  const [[at, way], setPlace] = useState<[number, number]>([0, 1]);
  const reduced = usePrefersReducedMotion();
  const count = slots.length;
  const top = slots[at];
  const strip = useRef<HTMLUListElement>(null);
  // the strip scrolls sideways (with no bar showing) to keep the design on show in the middle of it
  useEffect(() => {
    const list = strip.current, chip = list?.children[at] as HTMLElement | undefined;
    if (!list || !chip) return;
    list.scrollTo({ left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
  }, [at, reduced]);
  // one fewer than all of them at most, so there is always a card to bring in as another leaves
  const pile = Array.from({ length: Math.max(1, Math.min(IN_PILE, count - 1)) }, (_, depth) => ({ depth, slot: slots[(at + depth) % count] }));

  const show = (index: number, direction: number) => { playSound("slide", { pitch: direction > 0 ? 3 : 0 }); setPlace([(index + count) % count, direction]); };

  return (
    <div className="mt-5 md:hidden">
      <div className="relative isolate h-[min(104vw,46svh)] overflow-x-clip [@media(max-height:680px)]:h-[38svh] [container-type:size]">
        {/* the top design's own colours, spilling softly behind the pile */}
        <AnimatePresence initial={false}>
          <motion.div key={top.image.src} aria-hidden className="pointer-events-none absolute inset-x-[12%] inset-y-[12%] -z-10 blur-[46px] saturate-150" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <Artwork image={top.image} sizes="(min-width: 768px) 1px, 80vw" />
          </motion.div>
        </AnimatePresence>
        <AnimatePresence initial={false} custom={way}>
          {pile.map(({ slot, depth }) => (
            <motion.div key={slot.image.src} custom={{ way, depth }} variants={card} initial="enter" animate="lie" exit="leave" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }} className="pointer-events-none absolute inset-0 grid place-items-center">
              <PileCard slot={slot} depth={depth} swipeable={count > 1} onSwipe={(by) => show(at + by, by)} onOpen={onOpen} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="gd-wide mt-3 flex items-center gap-3">
        <button type="button" data-sound="none" onClick={() => show(at - 1, -1)} aria-label="Previous design" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)]">←</button>
        <p aria-live="polite" className="min-w-0 flex-1 text-center">
          <span className="gd-mono block truncate text-[10.5px]">{top.image.caption}</span>
          <span className="gd-mono mt-1 block text-[10px] tabular-nums text-[var(--muted)]"><b className="text-[var(--gd-accent)]">{pad(at + 1)}</b> / {pad(count)} · swipe the card</span>
        </p>
        <button type="button" data-sound="none" onClick={() => show(at + 1, 1)} aria-label="Next design" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)]">→</button>
      </div>

      {/* every design of the section at a glance */}
      <ul ref={strip} className="gd-no-scrollbar relative mt-2 flex gap-2 overflow-x-auto px-[calc(50%-1.5rem)] py-2">
        {slots.map((slot, i) => (
          <li key={slot.image.src} className="size-12 shrink-0">
            <button type="button" data-sound="none" onClick={() => { if (i !== at) show(i, i > at ? 1 : -1); }} aria-label={`Show ${slot.image.caption}`} aria-current={i === at ? "true" : undefined} className={`relative block size-12 overflow-hidden rounded-md transition-[opacity,transform] duration-300 ${i === at ? "scale-110 opacity-100 ring-2 ring-[var(--gd-accent)]" : "opacity-50"}`}>
              <Artwork image={slot.image} sizes="(min-width: 768px) 1px, 48px" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface PileCardProps {
  readonly slot: Slot;
  readonly depth: number;
  readonly swipeable: boolean;
  /** 1 asks for the next design, -1 for the one before. */
  readonly onSwipe: (by: 1 | -1) => void;
  readonly onOpen: OpenSlot;
}

/** One card, as large as fits while keeping the design's true shape. Only the top one can be touched. */
function PileCard({ slot, depth, swipeable, onSwipe, onOpen }: PileCardProps) {
  const present = useIsPresent(); // a card on its way out must not catch the next swipe or tap
  const dragged = useRef(false); // a swipe must not also count as a tap
  const onTop = present && depth === 0;
  const { image } = slot;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < SWIPE_PX && Math.abs(info.velocity.x) < FLICK_SPEED) return;
    onSwipe(info.offset.x < 0 ? 1 : -1);
  };

  return (
    <motion.div drag={onTop && swipeable ? "x" : false} dragSnapToOrigin dragElastic={0.9} dragConstraints={{ left: 0, right: 0 }} onDrag={(_, info) => { if (Math.abs(info.offset.x) > TAP_SLACK_PX) dragged.current = true; }} onDragEnd={onDragEnd} whileDrag={{ rotate: 3, scale: 1.02 }} className={`relative ${onTop ? "pointer-events-auto touch-pan-y" : "pointer-events-none"}`} style={{ width: `min(80cqw, calc(88cqh * ${image.width / image.height}))`, aspectRatio: `${image.width} / ${image.height}` }}>
      {/* a click with no pointer behind it (detail 0) comes from the keyboard, so no swipe came before it */}
      <button type="button" data-sound="own no-hover" tabIndex={onTop ? 0 : -1} aria-hidden={!onTop} aria-label={`View ${image.alt}`} onPointerDown={() => { dragged.current = false; }} onClick={(e) => { if (e.detail === 0 || !dragged.current) onOpen(slot); }} className="absolute inset-0 cursor-zoom-in overflow-hidden rounded-xl bg-[var(--card)] shadow-[0_18px_40px_-14px_rgba(0,0,0,.65)] ring-1 ring-white/15">
        <Artwork image={image} sizes="(min-width: 768px) 1px, 80vw" />
        <span aria-hidden className={`absolute inset-0 bg-black transition-opacity duration-300 ${depth === 0 ? "opacity-0" : depth === 1 ? "opacity-55" : "opacity-75"}`} />
      </button>
      {/* the selection box a design tool draws around the piece being worked on */}
      {depth === 0 && (
        <span aria-hidden className="pointer-events-none absolute -inset-1.5 border border-[var(--gd-accent)]">
          {CORNERS.map((corner) => <i key={corner} className={`absolute h-2 w-2 border border-[var(--gd-accent)] bg-[var(--bg)] ${corner}`} />)}
        </span>
      )}
    </motion.div>
  );
}
