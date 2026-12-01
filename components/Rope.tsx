"use client";

import { playSound } from "@/lib/sound/engine";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useIntroRevealed } from "@/lib/intro-store";
import { LitBulb } from "./rope/LitBulb";
import { useDropIn } from "./rope/use-drop-in";
import { useTheme } from "./ThemeProvider";

const LENGTH = 270; // rope length at rest (px)
const MAX_STRETCH = 90; // how much longer than rest it can be pulled
const PULL_TO_TOGGLE = 36; // downward pull (px) that flips the theme
const CLICK_SLOP = 5; // movement under this counts as a click
const HIDDEN_ON = ["/web-developer", "/graphic-designer", "/video-editor"]; // no theme switch on the work pages

// Neon palette (dark mode). Warm amber to match the page's warm dark background.
const NEON = {
  core: "#c4b5ff", // the glowing tube
  glass: "#8b6cff", // outer colour of the lit globe
} as const;
const CABLE_OFF = "#2b2727"; // unlit cable in light mode

const SWING = { type: "spring", stiffness: 90, damping: 5, mass: 1 } as const;

/**
 * Pull-cord. Grab the bulb and drag it in any direction: the rope bends with it
 * and swings back like a pendulum on release. A downward pull or a click flips
 * dark / light.
 */
export function Rope() {
  const { toggle, theme } = useTheme();
  const hidden = HIDDEN_ON.includes(usePathname());
  const lit = theme === "dark"; // the neon is on when the page is dark
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(0);
  const drop = useDropIn(LENGTH, dx, dy, useIntroRevealed()); // falls in from the top on page load

  const bx = dx;
  const by = useTransform(dy, (v) => LENGTH + v);
  const geom = (x: number, y: number) => {
    const ey = LENGTH + y;
    const slack = Math.max(0, LENGTH - Math.hypot(x, ey));
    const k = Math.min(1, slack / 25); // 0 = taut rope, 1 = slack rope (blended so nothing jumps)
    const mix = (a: number, b: number) => a * (1 - k) + b * k;

    // Taut: gentle bow. Slack: rope falls past the bulb and curls into a loop beneath it.
    const c1x = mix(0, -slack * 0.4), c1y = mix(ey * 0.413, ey + slack * 0.95);
    const c2x = mix(x / 3, x + slack * 0.65), c2y = mix(ey * 0.747, ey + slack * 1.15);

    // The bulb lines up with the rope's end: its axis follows the direction the rope arrives from.
    const deg = (tx: number, ty: number) => (Math.atan2(-tx, ty) * 180) / Math.PI;
    const taut = deg(x - x / 3, ey - ey * 0.747);
    let loose = deg(x - (x + slack * 0.65), ey - (ey + slack * 1.15));
    if (loose - taut > 180) loose -= 360;
    if (taut - loose > 180) loose += 360;

    return { d: `M0 0 C ${c1x} ${c1y} ${c2x} ${c2y} ${x} ${ey}`, angle: mix(taut, loose) };
  };

  const angle = useTransform([dx, dy], ([x, y]: number[]) => geom(x, y).angle);
  const path = useTransform([dx, dy], ([x, y]: number[]) => geom(x, y).d);

  const release = () => {
    animate(dx, 0, SWING);
    animate(dy, 0, SWING);
  };

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    moved.current = 0;
    drop.jump(0); // grabbed mid-fall: finish the fall at once, so no landing bounce fights the drag
    dx.stop();
    dy.stop();
  };

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!start.current) return;
    let x = e.clientX - start.current.x;
    let y = e.clientY - start.current.y;
    moved.current = Math.max(moved.current, Math.hypot(x, y));
    // keep the rope within its max length, anchored at the top
    const len = Math.hypot(x, LENGTH + y);
    const max = LENGTH + MAX_STRETCH;
    if (len > max) {
      const k = max / len;
      x *= k;
      y = (LENGTH + y) * k - LENGTH;
    }
    if (LENGTH + y < 50) y = 50 - LENGTH; // can't push right into the anchor
    dx.set(x);
    dy.set(y);
  };

  const pull = () => {
    playSound("switch", { pitch: lit ? 5 : 0 }); // brighter going to light than to dark
    toggle();
  };

  const onUp = () => {
    if (!start.current) return;
    start.current = null;
    if (dy.get() > PULL_TO_TOGGLE || moved.current < CLICK_SLOP) pull();
    release();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pull();
      drop.jump(0);
      dy.set(22);
      release();
    }
  };

  if (hidden) return null; // after the hooks, so the cord keeps its place for when you return

  return (
    <motion.div data-sound="none" className="rope-anchor pointer-events-none fixed top-0 z-[60] h-0 w-0" style={{ y: drop }}>
      <svg aria-hidden className="absolute overflow-visible" style={{ left: 0, top: 0 }} width="1" height="1">
        <defs>
          <linearGradient id="rope-lit" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={LENGTH}>
            <stop offset="0" stopColor={NEON.glass} stopOpacity=".28" />
            <stop offset=".55" stopColor={NEON.glass} stopOpacity=".6" />
            <stop offset="1" stopColor={NEON.core} />
          </linearGradient>
          {/* generous fixed region so the glow is never clipped as the cable swings */}
          <filter id="rope-glow" filterUnits="userSpaceOnUse" x="-300" y="-40" width="600" height="700">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {/* soft halo (only visible in dark mode) */}
        <motion.path d={path} fill="none" stroke="url(#rope-lit)" strokeWidth={7} strokeLinecap="round" filter="url(#rope-glow)" style={{ opacity: lit ? 0.7 : 0, transition: "opacity .45s ease" }} />
        {/* the cable itself: dark and unlit in light mode, glowing tube in dark mode */}
        <motion.path d={path} fill="none" stroke={lit ? "url(#rope-lit)" : CABLE_OFF} strokeWidth={lit ? 2.2 : 3} strokeLinecap="round" style={{ transition: "stroke .45s ease" }} />
        {/* thin highlight along the cable */}
        <motion.path d={path} fill="none" stroke={lit ? "rgba(225,215,255,.35)" : "rgba(255,255,255,.35)"} strokeWidth={0.8} strokeLinecap="round" transform="translate(-0.6 0)" style={{ transition: "stroke .45s ease" }} />
      </svg>
      <motion.button
        type="button"
        aria-label={`Pull to switch to ${theme === "dark" ? "light" : "dark"} mode`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className="pointer-events-auto absolute left-[-24px] top-[-4px] flex h-[64px] w-[48px] cursor-grab touch-none select-none justify-center active:cursor-grabbing"
        style={{ x: bx, y: by, rotate: angle, transformOrigin: "50% 4px" }}
        whileHover={{ scale: 1.06 }}
      >
        <span aria-hidden className="relative mt-[2px] block h-[40px] w-[26px]">
          <LitBulb on={lit} />
          {/* the switched-off bulb (light theme) */}
          <span className="absolute inset-0 block" style={{ opacity: lit ? 0 : 1, transition: "opacity .25s ease" }}>
          {/* metal base where the cable enters */}
          <span className="absolute inset-x-[6px] top-0 h-[9px] rounded-[2px]" style={{ background: "linear-gradient(90deg,#5b5757,#cfcac4 45%,#3d3a3a)" }} />
          <span className="absolute inset-x-[7px] top-[3px] h-px bg-black/40" />
          {/* glass globe */}
          <span
            className="absolute inset-x-0 top-[7px] h-[28px] rounded-full"
            style={{ background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,.85) 0%, rgba(210,206,200,.55) 40%, rgba(120,115,110,.45) 100%)", boxShadow: "inset -3px -4px 6px rgba(0,0,0,.18), 0 6px 8px rgba(0,0,0,.25)" }}
          >
            {/* filament */}
            <svg viewBox="0 0 26 28" className="absolute inset-0" fill="none">
              <path d="M9 22 V15 L11.5 11 L14.5 15 L17 11 V22" stroke="#6b6560" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            {/* glass highlight */}
            <span className="absolute left-[5px] top-[4px] h-[7px] w-[5px] rounded-full bg-white/60 blur-[1px]" />
          </span>
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}
