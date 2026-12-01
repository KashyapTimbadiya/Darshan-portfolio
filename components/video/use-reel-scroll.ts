import { useChangeCue } from "@/lib/sound/use-change-cue";
import { playSound } from "@/lib/sound/engine";
import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useCallback, useState, type RefObject } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { plateau } from "./ring-math";

/**
 * Where the ring is, taken from the page's scroll position and nothing else. `goTo` and `dragTo` move the
 * page; the ring then follows.
 */
export function useReelScroll(section: RefObject<HTMLElement | null>, count: number) {
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, (p) => p * (count - 1));
  const turn = useTransform(position, plateau);
  const [index, setIndex] = useState(0);
  useMotionValueEvent(position, "change", (v) => setIndex(Math.min(count - 1, Math.max(0, Math.round(v)))));

  useChangeCue(index, (next, before) => playSound("slide", { pitch: next > before ? 3 : 0 }));

  /** The page scroll positions where the first and last reels are at the front. */
  const range = useCallback(() => {
    const element = section.current;
    if (!element) return null;
    const start = element.getBoundingClientRect().top + window.scrollY;
    return { start, end: start + element.offsetHeight - document.documentElement.clientHeight };
  }, [section]);

  const goTo = useCallback((target: number) => {
    const span = range();
    if (!span) return;
    const i = Math.min(count - 1, Math.max(0, target));
    const top = span.start + (i * (span.end - span.start)) / (count - 1);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { duration: 0.9 });
    else window.scrollTo({ top, behavior: "smooth" });
  }, [range, count]);

  const dragTo = useCallback((target: number) => {
    const span = range();
    if (!span) return;
    const top = Math.min(span.end, Math.max(span.start, target));
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: "instant" });
  }, [range]);

  /** Page pixels it takes to turn the ring by one reel. */
  const pixelsPerReel = useCallback(() => { const span = range(); return span ? (span.end - span.start) / (count - 1) : 0; }, [range, count]);

  return { position, turn, index, goTo, dragTo, pixelsPerReel };
}
