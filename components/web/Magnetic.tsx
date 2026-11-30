"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const SPRING = { stiffness: 220, damping: 14 };

/** Whatever is inside is drawn a little towards the mouse, and springs back when it leaves. */
export function Magnetic({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const toX = useMotionValue(0);
  const toY = useMotionValue(0);
  const x = useSpring(toX, SPRING);
  const y = useSpring(toY, SPRING);
  const onPointerMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    toX.set((e.clientX - box.left - box.width / 2) * 0.28);
    toY.set((e.clientY - box.top - box.height / 2) * 0.4);
  };
  return (
    <span className="inline-block p-1" onPointerMove={onPointerMove} onPointerLeave={() => { toX.set(0); toY.set(0); }}>
      <motion.span className="inline-block" style={{ x, y }}>{children}</motion.span>
    </span>
  );
}
