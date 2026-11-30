import { useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";

const SPRING = { stiffness: 80, damping: 18 };

/**
 * Leans something towards the pointer, wherever it is on screen. `x` and `y` run from -1 to 1 for layers that
 * should slide by different amounts. Only with a real mouse, and only when `enabled`.
 */
export function usePointerTilt(enabled: boolean, degreesY = 10, degreesX = 6) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);
  const rotateY = useTransform(x, (v) => v * degreesY);
  const rotateX = useTransform(y, (v) => v * -degreesX);

  useEffect(() => {
    if (!enabled || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); rawX.set(0); rawY.set(0); };
  }, [enabled, rawX, rawY]);

  return { rotateX, rotateY, x, y };
}
