import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useCallback, useState, type RefObject } from "react";
import { getLenis } from "@/lib/lenis-instance";

/** Which project is showing, taken from the page's scroll position and nothing else. */
export function useProjectScroll(section: RefObject<HTMLElement | null>, count: number) {
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, (p) => p * (count - 1));
  const [index, setIndex] = useState(0);
  useMotionValueEvent(position, "change", (v) => setIndex(Math.min(count - 1, Math.max(0, Math.round(v)))));

  const goTo = useCallback((target: number) => {
    const element = section.current;
    if (!element) return;
    const i = Math.min(count - 1, Math.max(0, target));
    const start = element.getBoundingClientRect().top + window.scrollY;
    const top = start + (i * (element.offsetHeight - document.documentElement.clientHeight)) / (count - 1);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { duration: 0.9 });
    else window.scrollTo({ top, behavior: "smooth" });
  }, [section, count]);

  return { position, index, goTo };
}
