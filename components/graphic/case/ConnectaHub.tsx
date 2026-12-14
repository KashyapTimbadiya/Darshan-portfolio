"use client";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { OpenSlot, Slot } from "./types";

/* eslint-disable @next/next/no-img-element */

const HOLD_MS = 2000; // how long a post rests on the phone before the next one sets off
const TRAVEL_MS = 1100; // the line's journey from a node to the phone
const QUICK_MS = 400; // the same journey for a node being pointed at
const PHONE_CHROME = 66; // what the bars, the name row and the padding take from the phone's height
const PHONE_SIDES = 22; // its side padding and border
const EASE = [0.45, 0.05, 0.35, 1] as const;
const pad = (n: number): string => String(n).padStart(2, "0");

/** Where a post's node sits, as parts of the stage: half down the left, half down the right, bowed outward. */
function place(i: number, count: number): { x: number; y: number; left: boolean } {
  const lefts = Math.floor(count / 2);
  const left = i < lefts;
  const column = left ? lefts : count - lefts;
  const at = ((left ? i : i - lefts) + 0.5) / column;
  const x = 0.2 - 0.14 * Math.sin(Math.PI * at);
  return { x: left ? x : 1 - x, y: at, left };
}

/**
 * Connecta: everything connects to one phone, and it runs by itself like stories. A line sets off from the next
 * post's node, and when it touches the phone that post opens from the very spot. Point at a node to send its post
 * straight away, and click the phone to see it whole.
 */
export function ConnectaHub({ slots, onOpen, label }: { slots: readonly Slot[]; onOpen: OpenSlot; label: string }) {
  const [on, setOn] = useState(0); // the post on the phone
  const [wire, setWire] = useState(0); // the node whose line is out: on its way, or arrived
  const [picked, setPicked] = useState(false); // a node is being pointed at, so the show waits there
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { amount: 0.3 });
  const reduced = usePrefersReducedMotion();
  const playing = seen && !picked && !reduced;
  const count = slots.length;
  const current = slots[on];
  const ratio = current.image.width / current.image.height;
  const travel = reduced ? 0 : picked ? QUICK_MS : TRAVEL_MS;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // one step at a time: the line arrives and the post changes, or the post has rested and the next line sets off
  useEffect(() => {
    if (wire !== on) {
      const arrive = window.setTimeout(() => setOn(wire), travel);
      return () => window.clearTimeout(arrive);
    }
    if (!playing) return;
    const leave = window.setTimeout(() => setWire((on + 1) % count), HOLD_MS);
    return () => window.clearTimeout(leave);
  }, [wire, on, playing, travel, count]);

  const send = (i: number) => { setPicked(true); setWire(i); };

  const half = ((size.h - PHONE_CHROME) * ratio + PHONE_SIDES) / 2;
  /** The line of a node, in the stage's pixels: from the node to its own spot on the near side of the phone. */
  const line = (i: number) => {
    const { x, y, left } = place(i, count);
    const from = { x: x * size.w, y: y * size.h };
    const to = { x: size.w / 2 + (left ? -half : half), y: size.h / 2 + (y - 0.5) * size.h * 0.45 };
    const mid = (from.x + to.x) / 2;
    return { d: `M ${from.x} ${from.y} C ${mid} ${from.y}, ${mid} ${to.y}, ${to.x} ${to.y}`, to, left };
  };
  const ready = size.w > 0;
  const live = ready ? line(wire) : null;
  const landed = ready ? line(on) : null;
  // the post opens outward from the spot the line touched, given in per cent of the screen
  const spot = `${place(on, count).left ? 0 : 100}% ${50 + (place(on, count).y - 0.5) * 45}%`;

  return (
    <div className="gd-wide mt-10">
      {/* the stage takes the height left under the heading, so it is seen whole without scrolling */}
      <div ref={stage} className="relative h-[var(--h)] [--h:clamp(320px,100svh_-_420px,640px)]">
        {live && (
          <svg aria-hidden className="absolute inset-0 size-full overflow-visible" fill="none">
            {slots.map((s, i) => <path key={s.image.src} d={line(i).d} stroke="var(--line)" />)}
            <motion.path key={wire} d={live.d} stroke="var(--gd-accent)" strokeWidth={2.5} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: travel / 1000, ease: EASE }} />
          </svg>
        )}
        {/* the glowing head of the line, on its way to the phone */}
        {live && !reduced && (
          <motion.span key={wire} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 size-3 rounded-full bg-[var(--gd-accent)] shadow-[0_0_14px_4px_var(--gd-accent)]" style={{ offsetPath: `path("${live.d}")`, offsetRotate: "0deg" }} initial={{ offsetDistance: "0%" }} animate={{ offsetDistance: "100%" }} transition={{ duration: travel / 1000, ease: EASE }} />
        )}

        {slots.map((s, i) => {
          const { x, y } = place(i, count);
          return (
            <button
              key={s.image.src}
              type="button"
              aria-label={`Show ${s.image.caption}`}
              aria-current={wire === i ? "true" : undefined}
              onPointerEnter={() => send(i)}
              onPointerLeave={() => setPicked(false)}
              onFocus={() => send(i)}
              onBlur={() => setPicked(false)}
              onClick={() => send(i)}
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: "min(76px, calc(var(--h) / 7))" }}
              className={`absolute aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer overflow-hidden rounded-full border-2 bg-[var(--bg)] p-[3px] transition-[border-color,scale] duration-300 ${wire === i ? "scale-[1.18] border-[var(--gd-accent)]" : "border-[var(--line)] hover:border-[var(--gd-accent)]"}`}
            >
              <img src={s.image.src} alt="" width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className={`size-full rounded-full object-cover transition-[filter] duration-300 ${wire === i ? "" : "brightness-75 saturate-50"}`} />
            </button>
          );
        })}

        {/* the phone: as tall as the stage, its screen in the post's own shape so nothing is cut off */}
        <div className="absolute left-1/2 top-0 flex h-full -translate-x-1/2 flex-col rounded-[30px] border border-white/20 bg-[#0b0b12] p-2.5 text-white shadow-[0_40px_70px_-25px_rgba(0,0,0,.85)]">
          {/* the phone lights up as the line touches it */}
          <motion.span key={on} aria-hidden className="pointer-events-none absolute -inset-px rounded-[30px] border-2 border-[var(--gd-accent)] shadow-[0_0_34px_var(--gd-accent)]" initial={{ opacity: reduced ? 0 : 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.9 }} />
          <div aria-hidden className="flex gap-[3px] px-1.5 pt-1">
            {slots.map((s, i) => (
              <span key={s.image.src} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/25">
                {i <= on && <motion.span key={`${on}-${playing}`} className="block h-full origin-left bg-white" initial={{ scaleX: i === on && playing ? 0 : 1 }} animate={{ scaleX: 1 }} transition={{ duration: (HOLD_MS + TRAVEL_MS) / 1000, ease: "linear" }} />}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 px-1.5 py-2">
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-[#1565f5] text-[11px] font-extrabold">c</span>
            <span className="text-xs font-bold">{label.toLowerCase()}</span>
            <span className="gd-mono ml-auto text-[10px] tabular-nums text-white/60">{pad(on + 1)}/{pad(count)}</span>
          </div>
          <button type="button" aria-label={`View ${current.image.alt}`} onClick={() => onOpen(current)} className="relative cursor-zoom-in overflow-hidden rounded-[20px]" style={{ height: `calc(var(--h) - ${PHONE_CHROME}px)`, width: `calc((var(--h) - ${PHONE_CHROME}px) * ${ratio})` }}>
            <AnimatePresence initial={false}>
              <motion.img
                key={current.image.src}
                src={current.image.src}
                alt={current.image.alt}
                draggable={false}
                initial={{ clipPath: `circle(0% at ${spot})` }}
                animate={{ clipPath: `circle(150% at ${spot})` }}
                exit={{ opacity: 0.99 }} // stays underneath until the new one has spread over it
                transition={{ duration: reduced ? 0 : 0.6, ease: "easeOut" }}
                className="absolute inset-0 size-full object-cover"
              />
            </AnimatePresence>
            {landed && !reduced && <motion.span key={on} aria-hidden className="pointer-events-none absolute size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--gd-accent)]" style={{ left: spot.split(" ")[0], top: spot.split(" ")[1] }} initial={{ scale: 0.2, opacity: 0.85 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: 0.6 }} />}
          </button>
        </div>
      </div>
    </div>
  );
}
