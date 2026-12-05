import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 1023.98px)"; // below Tailwind's `lg`, where the pages switch to their phone layouts

function subscribe(onChange: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** True on screens narrower than `lg`. The server and the first render say false, like the reduced-motion hook. */
export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
