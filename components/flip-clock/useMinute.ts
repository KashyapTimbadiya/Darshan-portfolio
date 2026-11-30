import { useSyncExternalStore } from "react";

// The current minute as a number (minutes since 1970). 0 on the server and during hydration, so the
// HTML never disagrees with the browser; React then switches to the real value. It only changes once a minute.
function subscribe(onChange: () => void): () => void {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}
const getSnapshot = () => Math.floor(Date.now() / 60000);
const getServerSnapshot = () => 0;

export function useMinute(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
