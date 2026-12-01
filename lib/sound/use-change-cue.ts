import { useEffect, useRef } from "react";
import { scrollSoundsWanted } from "./engine";

const SETTLE_MS = 400;

/**
 * Calls `cue` when `value` changes because the visitor moved, such as a new chapter scrolled into view.
 * It stays quiet while a page is settling (on first load, and when a kept page is shown again, as this
 * effect starts over then) and whenever it is the site doing the scrolling.
 */
export function useChangeCue<T>(value: T, cue: (next: T, previous: T) => void): void {
  const previous = useRef(value);
  const armedAt = useRef(0);
  const latest = useRef(cue);
  useEffect(() => { latest.current = cue; });
  useEffect(() => { armedAt.current = performance.now() + SETTLE_MS; return () => { armedAt.current = Infinity; }; }, []);
  useEffect(() => {
    const before = previous.current;
    if (before === value) return;
    previous.current = value;
    if (performance.now() >= armedAt.current && scrollSoundsWanted()) latest.current(value, before);
  }, [value]);
}
