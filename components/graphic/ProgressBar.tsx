"use client";

import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import type { WorkCategory } from "@/lib/graphic-work";

/** A small status line pinned to the bottom while you are among the categories: which one, and how far along. */
export function ProgressBar({ categories, area }: { categories: readonly WorkCategory[]; area: RefObject<HTMLDivElement | null> }) {
  const [current, setCurrent] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: area, offset: ["start center", "end center"] });

  useEffect(() => {
    const sections = Array.from(area.current?.querySelectorAll<HTMLElement>("[data-gd-index]") ?? []);
    const inView = new Set<number>();
    // a thin band across the middle of the screen decides which category you are on
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => { const i = Number((e.target as HTMLElement).dataset.gdIndex); if (e.isIntersecting) inView.add(i); else inView.delete(i); });
      setCurrent(inView.size ? Math.max(...inView) : null);
    }, { rootMargin: "-50% 0px -49% 0px" });
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [area]);

  return (
    <AnimatePresence>
      {current !== null && (
        <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden bg-[var(--nav)] backdrop-blur-md md:block" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
          <div className="gd-wide py-2.5">
            <p className="gd-mono flex justify-between text-[10px] text-[var(--muted)]"><span><span className="text-[var(--fg)]">{String(current + 1).padStart(2, "0")}</span> / {String(categories.length).padStart(2, "0")} — {categories[current].short}</span><span>Graphic design</span></p>
            <span className="relative mt-2 block h-[2px] bg-[var(--line)]"><motion.span className="absolute inset-0 origin-left bg-[var(--fg)]" style={{ scaleX: scrollYProgress }} /></span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
