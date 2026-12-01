"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { nextWithVideo, type Reel } from "@/lib/video-work";
import { ReelCaption } from "./ReelCaption";
import { ReelCard } from "./ReelCard";
import { ReelTimeline } from "./ReelTimeline";
import { distanceFromFront, STEP_VH, type RingGeometry } from "./ring-math";
import { useCardPointer } from "./use-card-pointer";
import { useReelScroll } from "./use-reel-scroll";
import { useRingDrag } from "./use-ring-drag";
import { useVisitorBusy } from "./use-visitor-busy";

const SETTLE_MS = 220; // a reel must stay in front this long before its video is fetched

interface ReelRingProps {
  readonly reels: readonly Reel[];
  readonly geometry: RingGeometry;
  /** True while the full-screen viewer is open: the ring holds its video. */
  readonly paused: boolean;
  readonly onOpen: (index: number) => void;
  /** Set to a function that turns the ring to a reel. */
  readonly bringToFront: (goTo: (index: number) => void) => void;
}

/** A turning ring of reels, held on screen while the page scrolls past it one reel at a time. */
export function ReelRing({ reels, geometry, paused, onOpen, bringToFront }: ReelRingProps) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const count = reels.length;
  const { position, turn, index, goTo, dragTo, pixelsPerReel } = useReelScroll(section, count);
  const transform = useTransform(turn, (v) => `translateZ(${-geometry.radius}px) rotateY(${-v * geometry.step}deg)`);
  const [settled, setSettled] = useState(0);
  const [inView, setInView] = useState(false);
  const heading = useRef<number | null>(null); // the reel the arrow keys are on the way to
  const visitorBusy = useVisitorBusy();
  const played = useMotionValue(-1); // how far through the playing reel is, for the timeline
  const onProgress = useCallback((fraction: number) => played.set(fraction), [played]);

  useEffect(() => bringToFront(goTo), [bringToFront, goTo]);

  // arrived: the next arrow press counts from here again
  useEffect(() => { if (heading.current === index) heading.current = null; }, [index]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(index), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  // keyboard focus stays on whichever card is at the front
  useEffect(() => {
    if (cards.current.includes(document.activeElement as HTMLButtonElement)) cards.current[index]?.focus({ preventScroll: true });
  }, [index]);

  const drag = useRingDrag({
    getTop: () => window.scrollY,
    dragTo,
    // dragging by about one card's width turns the ring by one reel
    ratio: () => pixelsPerReel() / (geometry.cardW * 0.8),
    settle: (direction) => {
      const now = position.get();
      goTo(direction > 0 ? Math.ceil(now - 0.15) : Math.floor(now + 0.15));
    },
  });

  const onKeyDown = (e: KeyboardEvent) => {
    const target: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 };
    if (e.altKey || e.ctrlKey || e.metaKey || !(e.key in target)) return;
    e.preventDefault();
    // from where we are heading, not from where the turning ring has got to
    const from = heading.current ?? index;
    const next = Math.min(count - 1, Math.max(0, target[e.key] - index + from));
    const to = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : next;
    heading.current = to;
    goTo(to);
  };

  /** When the reel at the front ends, the ring turns to the next one that has a video. */
  const moveOn = () => {
    const next = nextWithVideo(reels, index);
    const box = section.current?.getBoundingClientRect();
    // turning the ring scrolls the page, so only while the ring fills the screen and nobody is holding it
    const filling = box && box.top <= 1 && box.bottom >= document.documentElement.clientHeight - 1;
    if (next === null || !filling || document.hidden || visitorBusy()) return false;
    goTo(next);
    return true;
  };

  const choose = useCallback((i: number) => (i === index ? onOpen(i) : goTo(i)), [index, onOpen, goTo]);
  const reach = useCallback((i: number) => {
    const distance = distanceFromFront(i, turn.get(), count);
    return distance * geometry.step < 80 ? distance : null; // the same limit as a card's own (see ReelCard)
  }, [turn, count, geometry.step]);
  const pointer = useCardPointer(cards, reach, choose);
  const register = useCallback((i: number, element: HTMLButtonElement | null) => { cards.current[i] = element; }, []);

  return (
    <div ref={section} className="ve-room relative" style={{ height: `calc(100svh + ${(count - 1) * STEP_VH}svh)` }}>
      <div ref={stage} className="sticky top-0 flex h-[100svh] flex-col px-5 pb-5 pt-[92px]">
        <div
          {...drag}
          onClick={pointer.onClick}
          onPointerDown={(e) => { pointer.notePress(e); drag.onPointerDown(e); }}
          onPointerMove={(e) => { drag.onPointerMove(e); pointer.showCursor(e); }}
          onWheel={() => { heading.current = null; }}
          data-lenis-prevent-touch // or its own touch-end handling would cancel the turn that follows a swipe
          role="group"
          aria-roledescription="carousel"
          aria-label="Reels. Scroll, drag or use the arrow keys to turn."
          onKeyDown={onKeyDown}
          className="relative grid min-h-0 flex-1 cursor-grab select-none place-items-center active:cursor-grabbing [touch-action:pan-y]"
          style={{ perspective: geometry.perspective }}
        >
          <span aria-hidden className="ve-floor pointer-events-none absolute left-1/2 top-1/2 h-16 -translate-x-1/2" style={{ width: geometry.cardW * 2.6, marginTop: geometry.cardH / 2 - 22 }} />
          <motion.div className="relative [transform-style:preserve-3d] will-change-transform" style={{ width: geometry.cardW, height: geometry.cardH, transform }}>
            {reels.map((reel, i) => (
              <ReelCard key={i} reel={reel} index={i} count={count} geometry={geometry} turn={turn} front={i === index} withVideo={i === index && i === settled} playing={inView && !paused} onEnd={moveOn} onProgress={onProgress} onChoose={choose} register={register} />
            ))}
          </motion.div>
        </div>
        <div className="space-y-5">
          <ReelCaption reel={reels[index]} index={index} count={count} onOpen={() => onOpen(index)} />
          <ReelTimeline reels={reels} index={index} position={position} played={played} onSelect={(i) => { heading.current = null; goTo(i); }} />
        </div>
      </div>
    </div>
  );
}
