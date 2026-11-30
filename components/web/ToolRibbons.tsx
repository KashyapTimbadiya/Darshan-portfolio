"use client";

import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { TOOLS } from "@/lib/web-work";
import { useOnScreen } from "./use-on-screen";

const BASE_PX_PER_S = 55;
const SCROLL_BOOST = 0.28; // extra speed for each pixel per second of scrolling
const MAX_BOOST = 900;

/** Two bands of tools crossing each other. They hurry when you scroll, and turn round when you scroll back. */
export function ToolRibbons() {
  const reduced = usePrefersReducedMotion();
  const section = useRef<HTMLElement>(null);
  const seen = useOnScreen(section, 0.05);
  const [held, setHeld] = useState(false); // under a moving mouse
  const [stopped, setStopped] = useState(false); // by the button
  useEffect(() => () => setHeld(false), []);

  if (reduced) {
    return (
      <section aria-label="Tools" className="wd-wide py-12">
        <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2.5">{TOOLS.map((t) => <li key={t} className="rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-4 py-2 text-sm font-semibold">{t}</li>)}</ul>
      </section>
    );
  }
  return (
    <section ref={section} aria-label="Tools" className="relative overflow-x-clip py-16 sm:py-20">
      <ul className="sr-only">{TOOLS.map((t) => <li key={t}>{t}</li>)}</ul>
      <div aria-hidden className="relative h-[116px] sm:h-[150px]" onPointerMove={(e) => { if (e.pointerType === "mouse") setHeld(true); }} onPointerLeave={() => setHeld(false)}>
        <Ribbon direction={-1} running={seen && !held && !stopped} className="top-[26%] rotate-[-3.4deg] bg-gradient-to-r from-[var(--wd-accent)] to-[var(--wd-accent-2)] text-white shadow-xl" />
        <Ribbon direction={1} running={seen && !held && !stopped} reverse className="top-[34%] rotate-[3deg] border-y border-[var(--line)] bg-[var(--fg)] text-[var(--bg)]" />
      </div>
      <div className="mt-8 flex justify-center">
        <button type="button" onClick={() => setStopped((v) => !v)} className="wd-label cursor-pointer rounded-full border border-[var(--line)] bg-[var(--wd-panel)] px-3.5 py-1.5 text-[10px]">{stopped ? "▶ Move ribbons" : "❚❚ Stop ribbons"}</button>
      </div>
    </section>
  );
}

function Ribbon({ direction, running, reverse = false, className }: { direction: 1 | -1; running: boolean; reverse?: boolean; className: string }) {
  const copy = useRef<HTMLSpanElement>(null);
  const width = useRef(0);
  const travel = useMotionValue(0);
  const x = useTransform(travel, (v) => (width.current ? (((v % width.current) + width.current) % width.current) - width.current : 0));
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 140, damping: 40 });
  const heading = useRef<1 | -1>(1);
  const names = reverse ? [...TOOLS].reverse() : TOOLS;

  useEffect(() => {
    if (!copy.current) return;
    const observer = new ResizeObserver(() => { width.current = copy.current?.offsetWidth ?? 0; });
    observer.observe(copy.current);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (!running) return;
    const v = velocity.get();
    if (Math.abs(v) > 40) heading.current = v > 0 ? 1 : -1;
    const speed = BASE_PX_PER_S + Math.min(MAX_BOOST, Math.abs(v) * SCROLL_BOOST);
    travel.set(travel.get() + direction * heading.current * speed * (Math.min(delta, 50) / 1000));
  });

  return (
    <div className={`absolute left-[-4%] w-[108%] overflow-hidden py-3 sm:py-4 ${className}`}>
      <motion.div className="flex w-max will-change-transform" style={{ x }}>
        {[0, 1, 2].map((n) => (
          <span key={n} ref={n === 0 ? copy : undefined} className="flex shrink-0 items-center">
            {names.map((t) => <span key={t} className="flex items-center text-xl font-extrabold uppercase tracking-tight sm:text-3xl"><span className="px-5 sm:px-7">{t}</span><span className="text-[0.5em] opacity-60">✦</span></span>)}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
