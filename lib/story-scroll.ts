import { getLenis } from "./lenis-instance";

interface StoryGeometry {
  readonly top: number; // document offset of the section
  readonly range: number; // scrollable distance while the section is pinned
}

/** Measured at call time (never cached) so resizes and font loads cannot make it stale. */
export function readGeometry(section: HTMLElement): StoryGeometry {
  const top = section.getBoundingClientRect().top + window.scrollY;
  return { top, range: Math.max(0, section.offsetHeight - window.innerHeight) };
}

/** Scroll position for the middle of chapter `i`'s band, so rounding can never land on a neighbour. */
export function chapterTarget(i: number, count: number, geo: StoryGeometry): number {
  const clamped = Math.min(count - 1, Math.max(0, i));
  return geo.top + ((clamped + 0.5) / count) * geo.range;
}

/** Smoothly scroll the page to chapter `i`. Uses Lenis when it is running, the browser otherwise. */
export function scrollToChapter(i: number, count: number, section: HTMLElement, reduced: boolean): void {
  const target = chapterTarget(i, count, readGeometry(section));
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(target, { duration: 0.9, immediate: reduced });
  else window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
}
