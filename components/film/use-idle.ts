import { useCallback, useEffect, useRef, useState } from "react";

const IDLE_MS = 2600;

/** True once nothing has been touched for a moment while `active`, so the player's controls can get out of the way. */
export function useIdle(active: boolean): { idle: boolean; wake: () => void } {
  const [quiet, setQuiet] = useState(false);
  const timer = useRef(0);
  const wake = useCallback(() => {
    setQuiet(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setQuiet(true), IDLE_MS);
  }, []);
  useEffect(() => {
    if (active) timer.current = window.setTimeout(() => setQuiet(true), IDLE_MS);
    return () => window.clearTimeout(timer.current);
  }, [active]);
  return { idle: active && quiet, wake };
}
