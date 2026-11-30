"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import type { Reel } from "@/lib/video-work";
import { PlayGlyph, ReelPoster } from "./ReelPoster";

const SPRING = { stiffness: 90, damping: 18 };
// left, middle, right: [sideways (% of a frame), depth px, lean deg, turn deg]
const FAN = [[-62, -70, -10, 24], [0, 50, 0, 0], [62, -70, 10, -24]] as const;

/** Three reels held like a hand of cards, leaning towards the pointer. Decoration only. */
export function HeroFan({ reels }: { reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const pointerX = useMotionValue(0); // -1 to 1 across the window
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, (v) => v * 16), SPRING);
  const rotateX = useSpring(useTransform(pointerY, (v) => v * -9), SPRING);

  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointerX.set((e.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, pointerX, pointerY]);

  return (
    <div aria-hidden className="relative grid h-[clamp(260px,36vw,470px)] place-items-center [perspective:1200px]">
      <motion.div className="relative aspect-[9/16] w-[clamp(120px,15vw,215px)] [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
        {FAN.map(([x, z, lean, turn], i) => (
          <motion.div
            key={i}
            className="ve-card absolute inset-0 overflow-hidden rounded-2xl"
            style={{ zIndex: i === 1 ? 2 : 1 }}
            initial={{ x: "0%", z: -200, rotateZ: 0, rotateY: -70, y: 60 }}
            animate={{ x: `${x}%`, z, rotateZ: lean, rotateY: turn, y: i === 1 ? -10 : 14 }}
            transition={{ duration: 1.1, delay: 0.3 + i * 0.09, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <ReelPoster reel={reels[i]} index={i} />
            {i === 1 && <span className="absolute inset-0 grid place-items-center"><PlayGlyph /></span>}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
