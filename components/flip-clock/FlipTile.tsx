"use client";

import { motion } from "motion/react";
import { useState } from "react";

const TILE_H = 22; // px
const HALF = TILE_H / 2;
const FLIP_S = 0.32; // one flap
const DIGITS = "0123456789";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TILE_BG = "bg-[#17122e] [:root[data-theme=dark]_&]:bg-[#221a45]";

interface Step {
  to: string; // the character this flap brings in
  delay: number; // seconds to wait before this flap starts (used to stagger tiles)
}

const alphabetOf = (ch: string) => (DIGITS.includes(ch) ? DIGITS : LETTERS.includes(ch) ? LETTERS : null);

/** Like a real flip clock being wound: step through the few characters before the target, in order. */
function countUp(ch: string): string[] {
  const set = alphabetOf(ch);
  if (!set) return [ch];
  const i = set.indexOf(ch);
  return [-3, -2, -1, 0].map((o) => set[(i + o + set.length) % set.length]);
}

function nextIn(ch: string): string {
  const set = alphabetOf(ch);
  return set ? set[(set.indexOf(ch) + 1) % set.length] : ch;
}

/** One half of a tile: the full character, centred on the whole tile and shifted so only its top or bottom half shows. */
function Half({ char, part, children }: { char: string; part: "top" | "bottom"; children?: React.ReactNode }) {
  const bottom = part === "bottom";
  return (
    <div className={`absolute inset-x-0 overflow-hidden ${TILE_BG} ${bottom ? "rounded-b-[3px]" : "rounded-t-[3px]"}`} style={{ top: bottom ? HALF : 0, height: HALF, backfaceVisibility: "hidden" }}>
      <div className="flex items-center justify-center font-mono text-[15px] font-bold leading-none text-[#f2efea]" style={{ height: TILE_H, transform: bottom ? `translateY(-${HALF}px)` : undefined }}>
        {char.trim() === "" ? "" : char}
      </div>
      {children}
    </div>
  );
}

interface FlipTileProps {
  value: string; // the single character this tile should show
  index: number; // position in the clock, used to stagger the count-up and the hover wave
  wave: number; // changes whenever the hover wave should run
  still: boolean; // reduced motion: just show the character
}

/**
 * One split-flap tile. When `value` changes it flips to the new character; the first time it gets a value
 * it counts up to it. Everything is driven from state (no effects): changes are queued as steps, and the
 * flap for the first queued step plays until it lands.
 */
export function FlipTile({ value, index, wave, still }: FlipTileProps) {
  const [shown, setShown] = useState(" "); // what is printed on the tile at rest
  const [queue, setQueue] = useState<Step[]>([]);
  const [seen, setSeen] = useState({ value: " ", wave, still });

  // Notice a new value or a new wave while rendering (React's "derive state from props" pattern).
  if (seen.value !== value || seen.wave !== wave || seen.still !== still) {
    setSeen({ value, wave, still });
    if (still) {
      // reduced motion (also if it was switched on mid-flip): show the character, drop any queued flaps
      setShown(value);
      setQueue([]);
    } else if (seen.value !== value) {
      const steps: Step[] = seen.value === " " && value !== " "
        ? countUp(value).map((to, k) => ({ to, delay: k === 0 ? index * 0.07 : 0 }))
        : [{ to: value, delay: 0 }];
      // a backlog (e.g. a tab left in the background) collapses: finish the flap in flight, skip the stale ones
      setQueue((q) => (q.length > 1 ? [q[0], ...steps] : [...q, ...steps]));
    } else if (value !== " ") {
      setQueue((q) => [...q, { to: nextIn(value), delay: index * 0.05 }, { to: value, delay: 0 }]); // hover wave: a quick flick and back
    }
  }

  const step = queue[0];
  const land = () => { if (step && !still) { setShown(step.to); setQueue((q) => q.slice(1)); } };

  return (
    <span data-char={shown} aria-hidden className="relative inline-block h-[22px] w-[15px] [perspective:240px]">
      {step && !still ? (
        <>
          {/* underneath: the new top half, and the old bottom half until the flap covers it */}
          <Half char={step.to} part="top">
            <motion.i className="absolute inset-0 bg-black" initial={{ opacity: 0.55 }} animate={{ opacity: [0.55, 0, 0] }} transition={{ duration: FLIP_S, times: [0, 0.5, 1], ease: "linear", delay: step.delay }} />
          </Half>
          <Half char={shown} part="bottom">
            <motion.i className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 0.55] }} transition={{ duration: FLIP_S, times: [0, 0.5, 1], ease: "linear", delay: step.delay }} />
          </Half>
          {/* the flap: front = old top half, back = new bottom half; it falls forward and down */}
          <motion.span
            key={`${shown}>${step.to}>${queue.length}`}
            className="absolute inset-x-0 top-0 block"
            style={{ height: HALF, transformOrigin: "50% 100%", transformStyle: "preserve-3d" }}
            initial={{ rotateX: 0 }}
            animate={{ rotateX: [0, -90, -180] }}
            transition={{ duration: FLIP_S, times: [0, 0.5, 1], ease: ["easeIn", "easeOut"], delay: step.delay }}
            onAnimationComplete={land}
          >
            <Half char={shown} part="top" />
            <span className="absolute inset-0" style={{ transform: "rotateX(180deg)", backfaceVisibility: "hidden" }}>
              <span className={`absolute inset-x-0 top-0 block overflow-hidden rounded-b-[3px] ${TILE_BG}`} style={{ height: HALF }}>
                <span className="flex items-center justify-center font-mono text-[15px] font-bold leading-none text-[#f2efea]" style={{ height: TILE_H, transform: `translateY(-${HALF}px)` }}>
                  {step.to.trim() === "" ? "" : step.to}
                </span>
              </span>
            </span>
          </motion.span>
        </>
      ) : (
        <>
          <Half char={shown} part="top" />
          <Half char={shown} part="bottom" />
        </>
      )}
      {/* the hinge: a fine groove across the middle with a notch at each end */}
      <i className="pointer-events-none absolute inset-x-0 z-[2] h-px bg-black/70" style={{ top: HALF - 0.5 }} />
      <i className="pointer-events-none absolute left-0 z-[2] h-[3px] w-[1.5px] rounded-r bg-black/60" style={{ top: HALF - 1.5 }} />
      <i className="pointer-events-none absolute right-0 z-[2] h-[3px] w-[1.5px] rounded-l bg-black/60" style={{ top: HALF - 1.5 }} />
    </span>
  );
}
