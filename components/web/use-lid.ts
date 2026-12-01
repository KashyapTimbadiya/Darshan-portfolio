import { playSound } from "@/lib/sound/engine";
import { animate, useMotionValue } from "motion/react";
import { useEffect, useState } from "react";

export const LID_SHUT = -89; // degrees

/**
 * Changes what is on the laptop the way a person would: close the lid, swap, open it again. While the lid is
 * shut or moving, `ready` is false. If the wanted project changes part way, the lid simply carries on from
 * where it is.
 */
export function useLid(wanted: number, awake: boolean) {
  const angle = useMotionValue(LID_SHUT);
  const [shown, setShown] = useState(wanted);
  const [openOn, setOpenOn] = useState<number | null>(null);
  const [asked, setAsked] = useState(wanted);
  if (asked !== wanted) { setAsked(wanted); setOpenOn(null); } // any change of mind means the lid is not settled

  useEffect(() => {
    if (!awake) return;
    if (wanted !== shown) {
      const closing = animate(angle, LID_SHUT, { duration: 0.62 * Math.max(0.3, 1 - angle.get() / LID_SHUT), ease: [0.45, 0.05, 0.35, 1], onComplete: () => { playSound("lidClack"); setShown(wanted); } });
      return () => closing.stop();
    }
    if (angle.get() < -1) playSound("lidOpen", { delay: 0.12 }); // not when it is already open
    const opening = animate(angle, 0, { duration: 0.95, delay: 0.12, ease: [0.4, 0, 0.15, 1], onComplete: () => setOpenOn(shown) });
    return () => opening.stop();
  }, [wanted, shown, awake, angle]);

  return { angle, shown, ready: openOn === wanted && shown === wanted };
}
