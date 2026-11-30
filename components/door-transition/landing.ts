import { DOORS } from "@/lib/data";
import { getLenis } from "@/lib/lenis-instance";
import { onScreen } from "@/lib/on-screen";
import { doorIndexOf, SECTION_OF } from "./destinations";
import { currentStageLayout } from "./stage-layout";

/** True for Home, My story, Contact and All work: pages we return to by way of the doors on the home page. */
export const arrivesByDoors = (destination: string): boolean => doorIndexOf(destination) < 0;

const pageTop = (el: HTMLElement): number => el.getBoundingClientRect().top + window.scrollY;

function jumpTo(top: number): void {
  getLenis()?.scrollTo(top, { immediate: true, force: true });
  window.scrollTo({ top, behavior: "instant" });
}

/**
 * Where the new page opens while it is still covered. A work page opens at its top. The home page opens at
 * its doors, lined up with the doors on the stage, so uncovering it changes nothing you can see.
 */
export function landOn(destination: string): void {
  const doors = arrivesByDoors(destination) ? onScreen("#work") : undefined;
  if (!doors) { jumpTo(0); return; }
  jumpTo(doorsViewTop(doors));
}

/** How far down the page must be scrolled to show the home page's doors the way the stage draws them. */
function doorsViewTop(doors: HTMLElement): number {
  return pageTop(doors) + doors.offsetHeight - currentStageLayout(DOORS.length).floorY;
}

const glideSeconds = (distance: number): number => Math.min(2.4, Math.max(1.1, distance / 1700));
const PAUSE_AT_DOORS_MS = 220; // a beat in front of the doors before one opens
const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** An ordinary scroll from wherever the page is now to the place that was asked for. */
export function glideTo(destination: string, instant = false): void {
  const id = SECTION_OF[destination];
  const section = id ? onScreen(`#${id}`) : undefined;
  if (id && !section) return;
  const lenis = getLenis();
  lenis?.resize(); // the new page may be taller than the one it last measured, which would cut the scroll short
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  const top = Math.min(limit, section ? pageTop(section) : 0);
  if (instant) jumpTo(top);
  else if (lenis) lenis.scrollTo(top, { duration: glideSeconds(Math.abs(top - window.scrollY)), easing: easeInOut });
  else window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Scrolls from wherever the visitor is to the doors, then calls `onThere`. Used before walking through a door
 * that was chosen from a menu. Returns a function that gives up.
 */
export function scrollToDoors(onThere: () => void): () => void {
  const doors = onScreen("#work");
  let done = false;
  const arrive = () => { if (!done) { done = true; onThere(); } };
  if (!doors) { const soon = window.setTimeout(arrive, 0); return () => window.clearTimeout(soon); }

  const lenis = getLenis();
  lenis?.resize();
  const top = Math.max(0, doorsViewTop(doors));
  const distance = Math.abs(top - window.scrollY);
  const seconds = distance < 4 ? 0 : glideSeconds(distance);
  // `force`: the page is already held still against the visitor's own scrolling
  if (lenis) lenis.scrollTo(top, { duration: seconds, easing: easeInOut, force: true });
  else window.scrollTo({ top, behavior: "smooth" });
  const timer = window.setTimeout(arrive, seconds * 1000 + PAUSE_AT_DOORS_MS);
  return () => { done = true; window.clearTimeout(timer); };
}
