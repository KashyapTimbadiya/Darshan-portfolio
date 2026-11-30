"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ROLES } from "@/lib/data";
import { GraphicScene } from "./role-window/GraphicScene";
import { UiUxScene } from "./role-window/UiUxScene";
import { usePrefersReducedMotion } from "./role-window/usePrefersReducedMotion";
import { WebScene } from "./role-window/WebScene";

const CYCLE_MS = 3800; // time each role stays on screen
const CYCLE_REDUCED_MS = 6000; // calmer pace, and no animation, for visitors who ask for reduced motion
const SCENES = [WebScene, UiUxScene, GraphicScene] as const; // same order as ROLES

/**
 * Shows each role in the tool that role works in: a code editor, a design tool, a vector editor.
 * Every scene plays its own small animation, then the next window rises in.
 */
export function RoleWindow() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false); // hover or keyboard focus pauses the cycle
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % ROLES.length), reduced ? CYCLE_REDUCED_MS : CYCLE_MS);
    return () => window.clearInterval(id);
  }, [paused, reduced]);

  const Scene = SCENES[i];
  const count = `${String(i + 1).padStart(2, "0")} / ${String(ROLES.length).padStart(2, "0")}`;

  return (
    <div className="relative w-full max-w-[590px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <ul className="sr-only" aria-label="Roles">{ROLES.map((r) => <li key={r}>{r}</li>)}</ul>
      <div aria-hidden>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={i}
            initial={reduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Scene text={ROLES[i]} count={count} still={reduced} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
