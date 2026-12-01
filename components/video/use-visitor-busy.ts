import { useCallback, useEffect, useRef } from "react";

const QUIET_MS = 1500; // covers the glide that carries on after a flick, a wheel turn or a jump to another reel
// "scroll" is heard on the way down, so the swipe row's own sideways scrolling counts too
const MOVES = ["scroll", "wheel", "keydown", "touchmove"] as const;
const HOLDS = ["pointerdown", "pointerup", "pointercancel", "touchstart", "touchend", "touchcancel"] as const;

/**
 * Tells whether the visitor is holding or moving something, or has only just stopped. Nothing should then move
 * by itself, or it would pull them away from where they are going.
 */
export function useVisitorBusy(): () => boolean {
  const last = useRef(-Infinity);
  const pressed = useRef(false);
  const fingers = useRef(0);

  useEffect(() => {
    const options = { capture: true, passive: true } as const;
    const moved = () => { last.current = performance.now(); };
    const held = (e: Event) => {
      // a finger that starts scrolling cancels its pointer but is still down, so touches are counted as well
      if (e instanceof PointerEvent) pressed.current = e.type === "pointerdown";
      else fingers.current = (e as TouchEvent).touches.length;
      moved();
    };
    MOVES.forEach((name) => window.addEventListener(name, moved, options));
    HOLDS.forEach((name) => window.addEventListener(name, held, options));
    return () => {
      MOVES.forEach((name) => window.removeEventListener(name, moved, options));
      HOLDS.forEach((name) => window.removeEventListener(name, held, options));
      pressed.current = false;
      fingers.current = 0;
    };
  }, []);

  return useCallback(() => pressed.current || fingers.current > 0 || performance.now() - last.current < QUIET_MS, []);
}
