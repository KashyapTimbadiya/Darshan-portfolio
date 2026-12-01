"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useOnScreen } from "@/components/web/use-on-screen";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import type { Reel } from "@/lib/video-work";
import { FrameVideo } from "./FrameVideo";
import { PlayGlyph, ReelPoster } from "./ReelPoster";

const SPRING = { stiffness: 90, damping: 18 };
// left, middle, right: [sideways (% of a frame), depth px, lean deg, turn deg]
const FAN = [[-62, -70, -10, 24], [0, 50, 0, 0], [62, -70, 10, -24]] as const;
const LIFT_Z = 120; // px: a chosen card comes in front of the middle one, which stands at 50
const LIFT = { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] } as const;

/**
 * Three reels held like a hand of cards, leaning towards the pointer, the first in the middle. Each one that has
 * a video plays silently, unless the visitor asks for less motion. Pointing at a card (or tapping it) brings it
 * to the front. Decoration only.
 */
export function HeroFan({ reels }: { reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const fan = useRef<HTMLDivElement>(null);
  const inView = useOnScreen(fan, 0.25);
  const hand = [reels[1], reels[0], reels[2]]; // left, middle, right
  // the card brought to the front; undefined until one has been, while the cards are still being dealt
  const [lifted, setLifted] = useState<number | null>();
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
    <div ref={fan} aria-hidden className="relative grid h-[clamp(260px,36vw,470px)] place-items-center [perspective:1200px]">
      <motion.div className="relative aspect-[9/16] w-[clamp(120px,15vw,215px)] [transform-style:preserve-3d]" style={{ rotateX, rotateY }}>
        {FAN.map(([x, z, lean, turn], i) => {
          const up = lifted === i;
          return (
            <motion.div
              key={i}
              className="ve-card absolute inset-0 overflow-hidden rounded-2xl"
              style={{ zIndex: up ? 3 : i === 1 ? 2 : 1 }}
              initial={{ x: "0%", z: -200, rotateZ: 0, rotateY: -70, y: 60 }}
              animate={{ x: `${x}%`, z: up ? LIFT_Z : z, rotateZ: up ? 0 : lean, rotateY: up ? 0 : turn, y: up ? -18 : i === 1 ? -10 : 14 }}
              transition={lifted === undefined ? { duration: 1.1, delay: 0.3 + i * 0.09, ease: [0.2, 0.8, 0.2, 1] } : LIFT}
              // a mouse lifts a card while over it; a finger's tap lifts it until another is tapped
              onPointerEnter={(e) => { if (e.pointerType === "mouse") setLifted(i); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") setLifted((now) => (now === i ? null : now)); }}
              onClick={() => setLifted(i)}
            >
              <ReelPoster reel={hand[i]} index={i} />
              {!reduced && hand[i]?.src
                ? <FrameVideo src={hand[i].src} poster={hand[i].poster} playing={inView} muted />
                : i === 1 && <span className="absolute inset-0 grid place-items-center"><PlayGlyph /></span>}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
