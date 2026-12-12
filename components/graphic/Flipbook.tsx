"use client";

import { playSound } from "@/lib/sound/engine";
import { curl, limitCorner, polygon, type Pt } from "@/lib/page-curl";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { motion, useInView } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Brochure, WorkImage } from "@/lib/graphic-work";

const pad = (n: number): string => String(n).padStart(2, "0");
const EASE = [0.2, 0.8, 0.2, 1] as const;
const SETTLE = { type: "spring", stiffness: 70, damping: 16, mass: 0.9 } as const;
const DRAG_GAIN = 1.45; // the corner travels this much further than the pointer, so a short drag turns a page
const FINISH_AT = 0.45; // let go with the corner nearer the spine than this share of the page's width and the page goes on over
const TAP_PX = 6; // a press that moves less than this is not a drag
const PEEK = { x: 54, y: 46 }; // how far the corner lifts when it is only hinting

/**
 * The shade each page has toward the fold, from the spine outward: the left page darkens over a narrow band, the
 * right one over a wider band that fades more slowly. Flat pages and a page being turned use the same two, so the
 * gutter looks the same at rest and mid-turn.
 */
const gutter = (side: "left" | "right", toward: number): string => (side === "right"
  ? `linear-gradient(${toward}deg, rgba(0,0,0,.09), rgba(0,0,0,.04) 4%, rgba(0,0,0,.012) 9%, transparent 13%)`
  : `linear-gradient(${toward}deg, rgba(0,0,0,.1), rgba(0,0,0,.035) 3%, transparent 7%)`);

/** Where the book sits sideways: a closed book is centred by its cover, a finished one by its back cover. */
const shiftFor = (turned: number, leaves: number): number => (turned === 0 ? -25 : turned >= leaves ? 25 : 0);
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

interface Turn { readonly dir: 1 | -1; readonly cornerY: number; readonly p: Pt }

/** One page lying flat, with the soft crease of the spine and the edge of the pages stacked beneath it. */
function Face({ page, side, stack, hard }: { page?: WorkImage; side: "left" | "right"; stack: boolean; hard: boolean }) {
  if (!page) return null;
  const edge = side === "right" ? 1 : -1;
  return (
    <div
      aria-hidden
      className={`absolute top-0 h-full overflow-hidden bg-white ${side === "right" ? "right-0 rounded-r-[4px]" : "left-0 rounded-l-[4px]"}`}
      style={{ width: "calc(50% + 1px)", boxShadow: `${stack ? `${edge}px 0 0 #e8e4dc, ${edge * 2}px 0 0 #d2ccbf, ${edge * 3}px 1px 0 #bab3a4, ${edge * 4}px 1px 0 #a49d8e, ` : ""}${hard ? `${edge * 6}px 4px 0 rgba(20,16,30,.45), ` : ""}${edge * 8}px 8px 18px -6px rgba(0,0,0,.4)` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={page.src} alt="" width={page.width} height={page.height} draggable={false} className="size-full object-cover" />
      <span className="absolute inset-0" style={{ background: gutter(side, side === "right" ? 90 : 270) }} />
    </div>
  );
}

/** The page being turned: what is still flat, the fold's shadow on the page beneath, and the folded-over flap. */
function TurnLayer({ w, h, turn, front, back }: { w: number; h: number; turn: Turn; front: WorkImage; back?: WorkImage }) {
  const fold = curl(w, h, turn.cornerY, turn.p);
  // as the page lands the fold shadows fade out and the page takes on the left (or right) page's own spine shade, so it settles with no jump
  const calm = clamp01((1 - clamp01((w - turn.p.x) / (2 * w))) / 0.22);
  const mirrored = turn.dir === -1; // turning back is the same motion seen in a mirror, so its pictures are mirrored to stand right
  const img = (page: WorkImage | undefined, flip: boolean) => (page
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={page.src} alt="" width={page.width} height={page.height} draggable={false} className="size-full object-cover" style={flip ? { transform: "scaleX(-1)" } : undefined} />
    : <span className="block size-full bg-[#f1eee6]" />);
  // the same soft crease the flat pages have at the spine, so it stays put while the page is held
  const crease = <span className="absolute inset-0" style={{ background: gutter(turn.dir === 1 ? "right" : "left", 90) }} />;
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-0" style={{ width: w, height: h, transform: `scaleX(${turn.dir})`, transformOrigin: "0 0" }}>
      {!fold && <div className="absolute inset-0 overflow-hidden bg-white">{img(front, mirrored)}{crease}</div>}
      {fold && (
        <>
          {/* the fold's shadow, falling on the page that is being uncovered */}
          <div className="absolute inset-0" style={{ clipPath: polygon(fold.source) }}>
            <div className="absolute left-0 top-0" style={{ width: fold.reach * 2, height: w * 0.22, transformOrigin: "0 0", transform: fold.shade, opacity: calm, background: "linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.16) 40%, transparent)" }} />
          </div>
          <div className="absolute inset-0 overflow-hidden bg-white" style={{ clipPath: polygon(fold.base) }}>{img(front, mirrored)}{crease}</div>
          {/* the flap: the back of the page, as the mirror image of the part that has come away */}
          <div className="absolute left-0 top-0" style={{ width: w, height: h, transformOrigin: "0 0", transform: fold.reflect, filter: `drop-shadow(0 0 9px rgba(0,0,0,${0.5 * calm}))` }}>
            <div className="absolute inset-0 overflow-hidden bg-[#f1eee6]" style={{ clipPath: polygon(fold.source) }}>
              {img(back, !mirrored)}
              <span className="absolute inset-0" style={{ background: gutter(turn.dir === 1 ? "left" : "right", 90), opacity: 1 - calm }} />
              <div className="absolute left-0 top-0" style={{ width: fold.reach * 2, height: w * 0.6, transformOrigin: "0 0", transform: fold.shade, opacity: calm, background: "linear-gradient(rgba(0,0,0,.42), rgba(0,0,0,.12) 35%, rgba(255,255,255,.1) 70%, transparent)" }} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * One brochure as a real book. It lies closed, its cover showing, the corner lifting now and then to say it can
 * be turned. Take a corner (or any part of a page) with the mouse or a finger and drag: the page curls over
 * with its shadow, and either goes on over or settles back when let go. Each turn sounds like paper.
 */
export function Flipbook({ brochure, onOpen }: { brochure: Brochure; onOpen: (images: readonly WorkImage[], start: number) => void }) {
  const { pages } = brochure;
  const leaves = Math.ceil(pages.length / 2);
  const aspect = pages[0].width / pages[0].height;
  const [turned, setTurned] = useState(0); // how many leaves lie over on the left
  const [turn, setTurn] = useState<Turn | null>(null);
  const [peek, setPeek] = useState<{ dir: 1 | -1; amount: number } | null>(null);
  const [size, setSize] = useState({ w: 380, h: 520 });
  const stage = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dir: 1 | -1; cornerY: number; at: Pt; moved: boolean } | null>(null);
  const run = useRef(0); // the animation frame of a page that is settling
  const busy = useRef(false);
  const peekRun = useRef(0);
  const peekAmount = useRef(0);
  const peekDir = useRef<1 | -1>(1);
  const seen = useInView(stage, { once: true, margin: "-25% 0px" });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = book.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth / 2, h: el.offsetHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // every picture is fetched as soon as the book is near, so no page arrives blank under a turning one
  useEffect(() => { if (seen) pages.forEach((p) => { const i = new Image(); i.src = p.src; }); }, [seen, pages]);

  const { w, h } = size;

  /** Eases the corner from `from` to where the page lies down again (finished) or where it began (not finished). */
  const settle = useCallback((dir: 1 | -1, cornerY: number, from: Pt, finish: boolean) => {
    cancelAnimationFrame(run.current);
    busy.current = true;
    const spine: Pt = { x: 0, y: cornerY };
    const bottom = cornerY > 0;
    let angle = Math.atan2(from.y - spine.y, from.x - spine.x);
    if (bottom && angle > 0) angle -= 2 * Math.PI; // the corner swings up from a bottom corner, down from a top one
    if (!bottom && angle < 0) angle += 2 * Math.PI;
    const target = finish ? (bottom ? -Math.PI : Math.PI) : 0;
    const radius = Math.max(1, Math.hypot(from.x - spine.x, from.y - spine.y));
    const span = Math.abs(target - angle) / Math.PI;
    const duration = (reduced ? 0 : 1) * (380 + 520 * span);
    const began = performance.now();
    const end = () => {
      busy.current = false;
      setTurn(null);
      if (finish) setTurned((t) => Math.max(0, Math.min(leaves, t + dir)));
    };
    const frame = (now: number) => {
      const k = duration === 0 ? 1 : clamp01((now - began) / duration);
      const e = finish ? 1 - (1 - k) ** 3 : 1 - (1 - k) ** 2;
      const a = angle + (target - angle) * e;
      const r = radius + (w - radius) * e;
      if (k >= 1) { end(); return; }
      setTurn({ dir, cornerY, p: { x: spine.x + Math.cos(a) * r, y: spine.y + Math.sin(a) * r } });
      run.current = requestAnimationFrame(frame);
    };
    run.current = requestAnimationFrame(frame);
  }, [leaves, reduced, w]);

  /** Turns a page by itself, for the arrow buttons and the keyboard. */
  const flip = useCallback((dir: 1 | -1) => {
    if (busy.current || (dir === 1 && turned >= leaves) || (dir === -1 && turned <= 0)) return;
    playSound("pageTurn");
    settle(dir, h, { x: w - 2, y: h - 2 }, true);
  }, [turned, leaves, settle, w, h]);

  // the corner's hint: it lifts and falls back, by itself once the book has come into view, and under the pointer
  const wavePeek = useCallback((dir: 1 | -1 | null) => {
    cancelAnimationFrame(peekRun.current);
    const goal = dir ? 1 : 0;
    const frame = () => {
      peekAmount.current += (goal - peekAmount.current) * 0.16;
      if (Math.abs(goal - peekAmount.current) < 0.01) peekAmount.current = goal;
      if (dir) peekDir.current = dir;
      setPeek(peekAmount.current > 0.005 ? { dir: peekDir.current, amount: peekAmount.current } : null);
      if (peekAmount.current !== goal) peekRun.current = requestAnimationFrame(frame);
    };
    peekRun.current = requestAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!seen || reduced) return;
    const lift = window.setTimeout(() => wavePeek(1), 1700);
    const drop = window.setTimeout(() => wavePeek(null), 3300);
    return () => { window.clearTimeout(lift); window.clearTimeout(drop); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduced]);
  useEffect(() => () => { cancelAnimationFrame(run.current); cancelAnimationFrame(peekRun.current); }, []);

  /** The pointer's place in a page's own frame: across from the spine (turned round for the left page) and down from the top. */
  const local = (e: PointerEvent, dir: 1 | -1): Pt => {
    const box = book.current!.getBoundingClientRect();
    const scale = box.width / book.current!.offsetWidth || 1;
    return { x: ((e.clientX - (box.left + box.width / 2)) * dir) / scale, y: (e.clientY - box.top) / scale };
  };
  const sideOf = (e: PointerEvent): 1 | -1 => {
    const box = book.current!.getBoundingClientRect();
    return e.clientX >= box.left + box.width / 2 ? 1 : -1;
  };

  const down = (e: PointerEvent) => {
    if (busy.current || !book.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const dir = sideOf(e);
    if ((dir === 1 && turned >= leaves) || (dir === -1 && turned <= 0)) return;
    const at = local(e, dir);
    if (at.x < -4 || at.x > w + 4 || at.y < -8 || at.y > h + 8) return;
    cancelAnimationFrame(peekRun.current);
    peekAmount.current = 0;
    setPeek(null);
    grab.current = { dir, cornerY: at.y > h / 2 ? h : 0, at, moved: false };
    stage.current?.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const g = grab.current;
    if (g) {
      const now = local(e, g.dir);
      if (!g.moved && Math.hypot(now.x - g.at.x, now.y - g.at.y) < TAP_PX) return;
      g.moved = true; // no sound yet: a turn makes one sound, when the page is let go
      const p = limitCorner({ x: w + (now.x - g.at.x) * DRAG_GAIN, y: g.cornerY + (now.y - g.at.y) * DRAG_GAIN }, w, h, g.cornerY);
      setTurn({ dir: g.dir, cornerY: g.cornerY, p });
      return;
    }
    if (busy.current || e.pointerType !== "mouse" || reduced) return;
    // the corner under the pointer lifts a little
    const dir = sideOf(e);
    const at = local(e, dir);
    const canTurn = dir === 1 ? turned < leaves : turned > 0;
    const near = canTurn && at.x > w - 120 && at.x < w + 8 && at.y > h - 120 && at.y < h + 8;
    if (near && !peek) wavePeek(dir);
    if (!near && peek) wavePeek(null);
  };
  const release = (e: PointerEvent) => {
    const g = grab.current;
    grab.current = null;
    if (stage.current?.hasPointerCapture(e.pointerId)) stage.current.releasePointerCapture(e.pointerId);
    if (!g || !g.moved) return;
    const now = local(e, g.dir);
    const p = limitCorner({ x: w + (now.x - g.at.x) * DRAG_GAIN, y: g.cornerY + (now.y - g.at.y) * DRAG_GAIN }, w, h, g.cornerY);
    const finish = p.x < w * FINISH_AT;
    playSound(finish ? "pageTurn" : "pageBack");
    settle(g.dir, g.cornerY, p, finish);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); flip(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); flip(-1); }
  };

  // the turn on show: one being dragged or settled, else the hint
  const hint: Turn | null = peek ? { dir: peek.dir, cornerY: h, p: { x: w - PEEK.x * peek.amount, y: h - PEEK.y * peek.amount } } : null;
  const shown = turn ?? hint;

  // what lies flat: the page under a turning one is the one being uncovered
  const covering = shown ? shown.dir : 0;
  const leftIndex = turned > 0 ? (covering === -1 ? turned * 2 - 3 : turned * 2 - 1) : -1;
  const rightIndex = turned < leaves ? (covering === 1 ? turned * 2 + 2 : turned * 2) : -1;
  const frontIndex = shown ? (shown.dir === 1 ? turned * 2 : turned * 2 - 1) : -1;
  const backIndex = shown ? (shown.dir === 1 ? turned * 2 + 1 : turned * 2 - 2) : -1;
  const at = (i: number): WorkImage | undefined => (i >= 0 && i < pages.length ? pages[i] : undefined);

  // while a page is turning the book slides to where it will sit
  const from = shiftFor(turned, leaves);
  const into = turn ? shiftFor(turned + turn.dir, leaves) : from;
  const progress = turn ? clamp01((w - turn.p.x) / (2 * w)) : 0;
  const x = from + (into - from) * progress;

  const left = turned > 0 ? turned * 2 - 1 : -1;
  const right = turned < leaves ? turned * 2 : -1;
  const onShow = [left, right].filter((i) => i >= 0 && i < pages.length);
  const label = onShow.length === 2 ? `Pages ${pad(onShow[0] + 1)}–${pad(onShow[1] + 1)}` : onShow.length === 1 ? (onShow[0] === 0 ? "Cover" : "Back cover") : "Back cover";

  return (
    <div className="mt-2">
      <div
        ref={stage}
        data-sound="none"
        tabIndex={0}
        aria-label={`${brochure.title}: drag a page to turn it, or use the arrow keys`}
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => { if (!grab.current && peek) wavePeek(null); }}
        className="relative mx-auto grid cursor-grab touch-pan-y select-none place-items-center overflow-x-clip py-8 outline-none active:cursor-grabbing focus-visible:outline-1 focus-visible:outline-[var(--gd-accent)] sm:py-10"
      >
        {/* light behind the book, slowly turning */}
        <motion.span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[min(78vw,780px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[70px]" style={{ background: "conic-gradient(from 0deg, var(--gd-accent), transparent 30%, var(--gd-accent) 55%, transparent 80%, var(--gd-accent))" }} animate={reduced ? undefined : { rotate: 360 }} transition={{ duration: 22, ease: "linear", repeat: Infinity }} />
        <motion.div initial={reduced ? false : { y: 140, scale: 0.7, opacity: 0, rotate: -5 }} animate={seen || reduced ? { y: 0, scale: 1, opacity: 1, rotate: 0 } : undefined} transition={{ duration: 1.1, ease: EASE }}>
          <motion.div
            ref={book}
            className="relative"
            animate={{ x: `${x}%` }}
            transition={turn || reduced ? { duration: 0 } : SETTLE}
            style={{ height: `min(540px, 60svh, calc((100vw - 48px) / ${2 * aspect}))`, aspectRatio: `${2 * aspect} / 1` }}
          >
            <span aria-hidden className="absolute inset-x-[4%] -bottom-6 h-7 rounded-[50%] bg-black/70 blur-xl" />
            <Face side="left" page={at(leftIndex)} stack={turned > 1} hard={leftIndex === 0 || leftIndex === pages.length - 1} />
            <Face side="right" page={at(rightIndex)} stack={turned < leaves - 1} hard={rightIndex === 0 || rightIndex === pages.length - 1} />
            {shown && frontIndex >= 0 && frontIndex < pages.length && <TurnLayer w={w} h={h} turn={shown} front={pages[frontIndex]} back={at(backIndex)} />}
          </motion.div>
        </motion.div>
      </div>

      <div className="gd-wide mx-auto mt-2 flex max-w-[820px] items-center gap-4">
        <button type="button" data-sound="none" onClick={() => flip(-1)} disabled={turned === 0} aria-label="Turn back" className="btn cursor-pointer disabled:opacity-35">←</button>
        <div className="h-px flex-1 bg-[var(--line)]"><span className="block h-px origin-left bg-[var(--gd-accent)] transition-transform duration-500" style={{ transform: `scaleX(${Math.max(0.03, turned / leaves)})` }} /></div>
        <p aria-live="polite" className="gd-mono min-w-[7.5rem] text-center text-[10.5px] text-[var(--muted)]"><b className="text-[var(--gd-accent)]">{label}</b></p>
        <button type="button" data-sound="none" onClick={() => flip(1)} disabled={turned >= leaves} aria-label="Turn forward" className="btn cursor-pointer disabled:opacity-35">→</button>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => onOpen(pages, Math.max(0, onShow[onShow.length - 1] ?? 0))} className="btn cursor-pointer">Enlarge {label.toLowerCase()}</button>
        <a href={brochure.pdf} download className="btn">Download PDF ↓</a>
      </div>
    </div>
  );
}
