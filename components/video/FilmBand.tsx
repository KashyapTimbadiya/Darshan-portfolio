"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { pad, type Reel } from "@/lib/video-work";

const MIN_FRAMES = 12; // a short list of reels is repeated until the strip is long enough to cross the screen

/** A strip of film made of every reel's frame, pulled sideways through the gate as the page scrolls. Decoration. */
export function FilmBand({ reels }: { reels: readonly Reel[] }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", reduced ? "2%" : "-38%"]);
  const back = useTransform(scrollYProgress, [0, 1], [reduced ? "-30%" : "-48%", "-30%"]);
  if (reels.length === 0) return null;

  const repeats = Math.ceil(MIN_FRAMES / reels.length);
  const frames = Array.from({ length: repeats }, () => reels).flat();

  const strip = (pos: typeof x, faint: boolean) => (
    <motion.div className={`ve-film flex w-max gap-2 px-2 py-0 ${faint ? "opacity-35" : ""}`} style={{ x: pos }}>
      {frames.map((reel, i) => (
        <div key={i} className="w-[clamp(120px,14vw,190px)] shrink-0">
          <div className="ve-sprockets" />
          <div className="relative my-1.5 aspect-[9/12] overflow-hidden rounded-[3px] bg-black">
            <Image src={reel.poster} alt="" fill sizes="190px" className="object-cover" />
            <span className="ve-mono absolute bottom-1 left-1.5 text-[9px] text-[#ffb86b]">{pad((i % reels.length) + 1)}A · {reel.title}</span>
          </div>
          <div className="ve-sprockets" />
        </div>
      ))}
    </motion.div>
  );

  return (
    <div ref={ref} aria-hidden className="relative -my-4 space-y-3 overflow-hidden py-10">
      <div className="-rotate-2">{strip(x, false)}</div>
      <div className="rotate-1">{strip(back, true)}</div>
    </div>
  );
}
