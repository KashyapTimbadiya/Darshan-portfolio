import { useEffect, useRef } from "react";
import { getLenis } from "@/lib/lenis-instance";
import { onScreen } from "@/lib/on-screen";
import { SECTION_OF } from "./destinations";
import { landOn } from "./landing";

const GIVE_UP_MS = 10000; // never leave the screen covered, even if something stalls (the longest trip plus a slow page)
const BLOCKED_KEYS = new Set(["Enter", " ", "Tab"]); // the overlay catches the pointer; this does the same for keys

interface TripGuards {
  readonly active: boolean;
  readonly arrived: boolean;
  readonly destination: string | null;
  readonly onCancel: () => void;
  readonly onStalled: () => void;
}

/** Everything that keeps the page safe while the door animation covers it. */
export function useTripGuards({ active, arrived, destination, onCancel, onStalled }: TripGuards): void {
  const stalled = useRef(onStalled);
  useEffect(() => { stalled.current = onStalled; });

  useEffect(() => {
    if (!active) return;
    getLenis()?.stop();
    const blockKeys = (event: KeyboardEvent) => {
      if (!BLOCKED_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", blockKeys, true);
    window.addEventListener("popstate", onCancel); // Back or Forward always wins over the animation
    return () => {
      window.removeEventListener("keydown", blockKeys, true);
      window.removeEventListener("popstate", onCancel);
      getLenis()?.start();
    };
  }, [active, onCancel]);

  // the give-up clock restarts when the page arrives, so a slow page never gets its reveal cut off part way
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => stalled.current(), GIVE_UP_MS);
    return () => window.clearTimeout(timer);
  }, [active, arrived]);

  // while still covered, put the new page where it should open
  useEffect(() => {
    if (!arrived || !destination) return;
    landOn(destination);
    const settle = window.setTimeout(() => landOn(destination), 180); // once more after the page has laid out
    return () => window.clearTimeout(settle);
  }, [arrived, destination]);
}

/**
 * Puts keyboard and screen-reader users where they have landed: at the section the address names, otherwise
 * at the new page's heading. (Focusing the top heading while looking at a section would send Tab back up.)
 */
export function focusLanding(destination: string): void {
  const id = SECTION_OF[destination];
  const target = (id ? onScreen(`#${id}`) : undefined) ?? onScreen("main h1");
  if (!target) return;
  target.tabIndex = -1;
  target.style.outline = "none";
  target.focus({ preventScroll: true });
}
