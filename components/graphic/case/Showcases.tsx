"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type PointerEvent } from "react";
import type { OpenSlot, Slot } from "./types";

interface Props { readonly slots: readonly Slot[]; readonly onOpen: OpenSlot; readonly label: string }
const pad = (n: number): string => String(n).padStart(2, "0");
const EASE = [0.2, 0.8, 0.2, 1] as const;

/* eslint-disable @next/next/no-img-element */

/** Connecta: a row of narrow slices. The one under the pointer opens wide to show its whole post. */
function Slices({ slots, onOpen, label }: Props) {
  const [on, setOn] = useState(0);
  return (
    <div className="gd-wide mt-10 flex h-[min(560px,64vh)] gap-1.5" onPointerLeave={() => setOn(0)}>
      {slots.map((s, i) => (
        <motion.button
          key={s.image.src}
          type="button"
          aria-label={`${label}: ${s.image.caption}`}
          onPointerEnter={() => setOn(i)}
          onFocus={() => setOn(i)}
          onClick={() => onOpen(s)}
          animate={{ flexGrow: on === i ? 9 : 1 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="group relative min-w-0 basis-0 cursor-pointer overflow-hidden border border-[var(--line)] bg-black/30"
        >
          <img src={s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className={`absolute inset-0 size-full object-cover object-top transition-[filter,transform] duration-500 ${on === i ? "scale-100 saturate-100" : "scale-110 saturate-50 brightness-75"}`} />
          <span className="gd-mono absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] text-white [text-shadow:0_1px_6px_#000] [writing-mode:vertical-rl]">{pad(i + 1)}</span>
        </motion.button>
      ))}
    </div>
  );
}

/** DhanSetu: a hand of cards held from below. The one you point at rises, straightens and comes forward. */
function Fan({ slots, onOpen, label }: Props) {
  const mid = (slots.length - 1) / 2;
  return (
    <div className="relative mx-auto mt-10 h-[min(540px,62vh)] w-full max-w-[1100px]">
      {slots.map((s, i) => {
        const d = i - mid;
        return (
          <motion.button
            key={s.image.src}
            type="button"
            aria-label={`${label}: ${s.image.caption}`}
            onClick={() => onOpen(s)}
            initial={{ rotate: 0, x: 0, y: 40, opacity: 0 }}
            whileInView={{ rotate: d * 9, x: d * 150, y: Math.abs(d) * 14, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            whileHover={{ rotate: 0, y: -46, scale: 1.14, zIndex: 20 }}
            whileFocus={{ rotate: 0, y: -46, scale: 1.14, zIndex: 20 }}
            transition={{ type: "spring", stiffness: 160, damping: 17, delay: 0 }}
            style={{ left: "calc(50% - min(150px, 14vw))", width: "min(300px, 28vw)", transformOrigin: "50% 120%", zIndex: i }}
            className="absolute bottom-0 aspect-[4/5] cursor-pointer overflow-hidden border border-white/20 shadow-[0_24px_50px_-12px_rgba(0,0,0,.75)]"
          >
            <img src={s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
          </motion.button>
        );
      })}
    </div>
  );
}

/** Kavish: one large poster and an index of every design. Point at a number and the poster changes. */
function Index({ slots, onOpen, label }: Props) {
  const [on, setOn] = useState(0);
  const cur = slots[on];
  return (
    <div className="gd-wide mt-10 grid items-stretch gap-8 lg:grid-cols-[auto_1fr]">
      <button type="button" aria-label={`Open ${cur.image.caption}`} onClick={() => onOpen(cur)} className="relative mx-auto aspect-[4/5] h-[min(560px,64vh)] cursor-pointer overflow-hidden border border-[var(--line)] bg-black/30">
        <AnimatePresence initial={false}>
          <motion.img
            key={cur.image.src}
            src={cur.image.src}
            alt={cur.image.alt}
            draggable={false}
            initial={{ clipPath: "inset(0 0 100% 0)", scale: 1.12 }}
            animate={{ clipPath: "inset(0 0 0% 0)", scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="absolute inset-0 size-full object-cover"
          />
        </AnimatePresence>
      </button>
      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div>
          <p className="gd-mono text-[11px] text-[var(--gd-accent)]">{label}</p>
          <p className="mt-2 font-extrabold leading-none tracking-[-0.05em] text-[var(--gd-accent)]" style={{ fontSize: "clamp(4rem, 11vw, 9rem)" }}>{pad(on + 1)}<span className="text-[var(--muted)] text-[0.3em] tracking-normal"> / {pad(slots.length)}</span></p>
          <p className="gd-mono mt-3 text-[11px] text-[var(--muted)]">{cur.image.caption}</p>
        </div>
        <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-7 xl:grid-cols-8">
          {slots.map((s, i) => (
            <li key={s.image.src}>
              <button
                type="button"
                aria-label={s.image.caption}
                onPointerEnter={() => setOn(i)}
                onFocus={() => setOn(i)}
                onClick={() => { setOn(i); onOpen(s); }}
                className={`relative block aspect-[4/5] w-full cursor-pointer overflow-hidden border transition-[border-color,opacity] duration-300 ${on === i ? "border-[var(--gd-accent)]" : "border-[var(--line)] opacity-55 hover:opacity-100"}`}
              >
                <img src={s.image.src} alt="" width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
                <span className="gd-mono absolute left-1 top-1 bg-black/70 px-1 text-[8px] text-white">{pad(i + 1)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// where each pinned card lies: across, down, turn (a loose scatter that still reads in order)
const PINS = [
  [2, 6, -7], [12, 30, 5], [20, 2, -3], [30, 34, 8], [40, 5, -6], [49, 32, 4],
  [58, 3, 7], [67, 33, -5], [76, 6, 6], [85, 30, -8], [92, 4, 4],
] as const;

/** Vedpras: designs pinned loosely to a board. Point at one and it comes off the board, straight and large. */
function Board({ slots, onOpen, label }: Props) {
  return (
    <div className="gd-wide relative mt-10 h-[min(580px,66vh)]">
      {slots.map((s, i) => {
        const [x, y, r] = PINS[i % PINS.length];
        return (
          <motion.button
            key={s.image.src}
            type="button"
            aria-label={`${label}: ${s.image.caption}`}
            onClick={() => onOpen(s)}
            initial={{ opacity: 0, y: -60, rotate: r * 3 }}
            whileInView={{ opacity: 1, y: 0, rotate: r }}
            viewport={{ once: true, margin: "-60px" }}
            whileHover={{ rotate: 0, scale: 1.55, zIndex: 40, y: -6 }}
            whileFocus={{ rotate: 0, scale: 1.55, zIndex: 40, y: -6 }}
            transition={{ type: "spring", stiffness: 180, damping: 18, delay: Math.min(i * 0.04, 0.4) }}
            style={{ left: `${x * 0.9}%`, top: `${y}%`, zIndex: i, width: "clamp(110px, 12vw, 168px)" }}
            className="absolute aspect-[3/4] cursor-pointer border-[5px] border-[#f4efe4] bg-[#f4efe4] shadow-[0_14px_30px_-10px_rgba(0,0,0,.8)]"
          >
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rotate-[-3deg] bg-[var(--gd-accent)]/70" />
            <img src={s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
          </motion.button>
        );
      })}
    </div>
  );
}

/** Om Engineering Works: the two sides of the card, laid on a table that tilts toward the pointer. */
function Tilt({ slots, onOpen, label }: Props) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setTilt({ x: ((e.clientX - box.left) / box.width - 0.5) * 2, y: ((e.clientY - box.top) / box.height - 0.5) * 2 });
  };
  return (
    <div className="gd-wide mt-10 grid h-[min(560px,64vh)] place-items-center [perspective:1400px]" onPointerMove={move} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <motion.div className="relative h-full w-full max-w-[760px] [transform-style:preserve-3d]" animate={{ rotateY: tilt.x * 14, rotateX: tilt.y * -10 }} transition={{ type: "spring", stiffness: 90, damping: 16 }}>
        {slots.map((s, i) => (
          <motion.button
            key={s.image.src}
            type="button"
            aria-label={`${label}: ${s.image.caption}`}
            onClick={() => onOpen(s)}
            whileHover={{ scale: 1.04 }}
            style={{ transform: `translateZ(${i * 90}px) translate(${i * 6 - 3}%, 0) rotate(${i ? 4 : -5}deg)`, width: "min(430px, 62%)", left: i ? "auto" : 0, right: i ? 0 : "auto", top: i ? "auto" : "2%", bottom: i ? "2%" : "auto" }}
            className="absolute aspect-[1800/1029] cursor-pointer overflow-hidden shadow-[0_40px_60px_-20px_rgba(0,0,0,.85)] ring-1 ring-white/25"
          >
            <img src={s.image.src} alt={s.image.alt} width={s.image.width} height={s.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

const SHOWCASE: Readonly<Record<string, (p: Props) => React.ReactElement>> = { connecta: Slices, dhansetu: Fan, kavish: Index, vedpras: Board, om: Tilt };

/** Every company's work is shown in its own way; null where a section has no showcase of its own. */
export function Showcase({ id, ...rest }: Props & { readonly id: string }): React.ReactElement | null {
  const View = SHOWCASE[id];
  return View ? <View {...rest} /> : null;
}

export const HAS_SHOWCASE = (id: string): boolean => id in SHOWCASE;
