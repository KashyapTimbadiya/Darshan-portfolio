"use client";

import { playSound } from "@/lib/sound/engine";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { OpenSlot, Slot } from "./types";

/* eslint-disable @next/next/no-img-element */

const DRAG_TURN = 0.5; // degrees of turn for each pixel dragged
const TAP_SLACK_PX = 8; // a pointer may drift this far and still be clicking

/**
 * The visiting card: one card with a front and a back. It makes a full turn when it comes into view, can be
 * spun by dragging it sideways, turned over or all the way round with the buttons, and clicked to see it whole.
 */
export function FlipCard({ slots, onOpen, label }: { slots: readonly Slot[]; onOpen: OpenSlot; label: string }) {
  const [front, back = front] = slots;
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.7 });
  const reduced = usePrefersReducedMotion();
  const turn = useMotionValue(0); // degrees the card has turned; it only ever adds up
  const goal = useRef(0); // where it is heading, so quick presses add up too
  const dragged = useRef(false);
  const [showsBack, setShowsBack] = useState(false);
  useMotionValueEvent(turn, "change", (deg) => setShowsBack(Math.cos((deg * Math.PI) / 180) < 0));

  const turnTo = (deg: number, duration = 1.1) => {
    goal.current = deg;
    animate(turn, deg, { duration: reduced ? 0 : duration, ease: [0.45, 0.05, 0.2, 1] });
  };

  // the one full turn that shows both sides, once the card is properly on screen
  useEffect(() => {
    if (!seen || reduced) return;
    goal.current = 360;
    const spin = animate(turn, 360, { duration: 2.8, delay: 0.35, ease: [0.45, 0.05, 0.25, 1] });
    return () => spin.stop();
  }, [seen, reduced, turn]);

  const by = (deg: number) => { playSound("slide"); turnTo(goal.current + deg, Math.abs(deg) > 180 ? 2 : 1.1); };
  const onPan = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > TAP_SLACK_PX) dragged.current = true;
    turn.stop();
    turn.set(turn.get() + info.delta.x * DRAG_TURN);
  };
  // let go: it carries on a little and comes to rest on a face
  const onPanEnd = (_: unknown, info: PanInfo) => turnTo(Math.round((turn.get() + info.velocity.x * 0.15) / 180) * 180, 0.8);

  const { image } = front;
  const face = "absolute inset-0 overflow-hidden rounded-xl ring-1 ring-white/25 [backface-visibility:hidden]";

  return (
    <div ref={stage} className="gd-wide mt-10 flex flex-col items-center gap-8 pb-4 max-md:mt-6 max-md:gap-6">
      <div className="w-full max-w-[min(680px,100vh)] [perspective:3200px]">
        <motion.button
          type="button"
          data-sound="own no-hover"
          aria-label={`View ${showsBack ? back.image.alt : image.alt}`}
          onPointerDown={() => { dragged.current = false; }}
          onPan={onPan}
          onPanEnd={onPanEnd}
          // a click with no pointer behind it (detail 0) comes from the keyboard, so no drag came before it
          onClick={(e) => { if (e.detail === 0 || !dragged.current) onOpen(showsBack ? back : front); }}
          style={{ rotateY: turn, aspectRatio: `${image.width} / ${image.height}` }}
          className="relative block w-full cursor-grab touch-pan-y rounded-xl shadow-[0_40px_60px_-24px_rgba(0,0,0,.85)] [transform-style:preserve-3d] active:cursor-grabbing"
        >
          <span className={face}>
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" draggable={false} className="size-full object-cover" />
          </span>
          <span className={`${face} [transform:rotateY(180deg)]`}>
            <img src={back.image.src} alt={back.image.alt} width={back.image.width} height={back.image.height} loading="lazy" draggable={false} className="size-full object-cover" />
          </span>
        </motion.button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button type="button" data-sound="none" onClick={() => by(180)} className="btn cursor-pointer">Turn over</button>
        <button type="button" data-sound="none" onClick={() => by(360)} className="btn cursor-pointer">Turn 360°</button>
        <p aria-live="polite" className="gd-mono w-full text-center text-[10.5px] text-[var(--muted)]">{label} · {showsBack ? "Back" : "Front"} · drag to spin</p>
      </div>
    </div>
  );
}
