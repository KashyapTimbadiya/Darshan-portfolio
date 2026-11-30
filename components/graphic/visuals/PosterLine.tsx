"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { WorkCategory } from "@/lib/graphic-work";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { Artwork } from "../Artwork";
import { pieces } from "../pieces";

const HANG = [-2.2, 1.6, -1, 2.4, -1.8, 1.1] as const; // each print hangs a little differently

/** Prints pegged on a line. Scrolling the page walks you along it; with reduced motion you swipe it yourself. */
export function PosterLine({ category }: { category: WorkCategory }) {
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: view, offset: ["start 0.85", "end 0.15"] });
  const x = useTransform(scrollYProgress, [0.12, 0.88], [0, -travel], { clamp: true });
  const prints = pieces(category.items, 6).slice(0, 12); // more than this would fly past; "View all" has the rest

  useEffect(() => {
    const measure = () => setTravel(Math.max(0, (track.current?.scrollWidth ?? 0) - (view.current?.clientWidth ?? 0)));
    const observer = new ResizeObserver(measure);
    if (view.current) observer.observe(view.current);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, [prints.length]);

  return (
    <div ref={view} className={`absolute inset-0 ${reduced ? "overflow-x-auto overflow-y-hidden" : "overflow-hidden"}`}>
      <motion.div ref={track} className="relative flex h-full w-max items-start gap-[5vw] px-8 sm:gap-10" style={{ x: reduced ? 0 : x }}>
        <span aria-hidden className="absolute inset-x-0 top-[14%] h-px bg-[var(--fg)] opacity-40" />
        {prints.map((image, i) => (
          <motion.figure
            key={i}
            className="relative h-[62%] shrink-0"
            style={{ aspectRatio: "3 / 4", top: "14%", originX: 0.5, originY: 0 }}
            initial={{ rotate: HANG[i % HANG.length] }}
            whileHover={reduced ? undefined : { rotate: [HANG[i % HANG.length], 3, -2.4, 1.2, 0], transition: { duration: 1.4, ease: "easeInOut" } }}
          >
            {/* the wooden peg */}
            <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-7 w-3 -translate-x-1/2 rounded-[2px] shadow-[0_2px_3px_rgba(0,0,0,.35)]" style={{ background: "linear-gradient(90deg,#d9b27c,#f0d3a4 45%,#a98456)" }} />
            <span className="absolute inset-0 bg-[var(--gd-paper)] p-2 shadow-[0_18px_30px_rgba(0,0,0,.24)]">
              <span className="relative block h-full w-full overflow-hidden"><Artwork image={image} index={i + 2} label={category.short} sizes="320px" /></span>
            </span>
            <figcaption className="gd-mono absolute -bottom-7 inset-x-0 truncate text-center text-[10px] text-[var(--muted)]">{image?.caption ?? `Print ${String(i + 1).padStart(2, "0")}`}</figcaption>
          </motion.figure>
        ))}
      </motion.div>
    </div>
  );
}
