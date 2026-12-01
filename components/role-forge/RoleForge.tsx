"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { useIntroRevealed } from "@/lib/intro-store";
import { CraftLayer } from "./CraftLayer";
import { FlyingWords } from "./FlyingWords";
import { CRAFT_ROLES, ROLE_HOLD_MS } from "./roles";
import "./role-forge.css";

const COUNT = CRAFT_ROLES.length;

/**
 * What I do, made in front of you: each role assembles letter by letter and is dressed in its own craft.
 * It moves on by itself; the bar under the current tab shows when. Pointing at it, or Pause, holds it.
 */
export function RoleForge() {
  const revealed = useIntroRevealed(); // starts on the first role once the intro film has gone
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const paused = hovered || held;
  const role = CRAFT_ROLES[index];

  // The tab's progress bar is the clock: when it has filled, the next role comes. Pausing the bar therefore
  // pauses the change, and it carries on from the same place.
  const next = () => setIndex((i) => (i + 1) % COUNT);

  return (
    <div className="rf" onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
      <ul className="sr-only" aria-label="Roles">{CRAFT_ROLES.map((r) => <li key={r.craft}>{r.words.join(" ")}</li>)}</ul>
      <div aria-hidden className="rf-stage">
        <AnimatePresence mode="wait">
          {revealed && <CraftLayer key={`layer-${role.craft}`} craft={role.craft} />}
        </AnimatePresence>
        <AnimatePresence mode="wait">
          {revealed && <FlyingWords key={role.craft} role={role} />}
        </AnimatePresence>
      </div>
      <div className="rf-tabs">
        {CRAFT_ROLES.map((r, i) => (
          <button key={r.craft} type="button" data-sound="step" onClick={() => setIndex(i)} aria-current={i === index ? "true" : undefined} aria-label={r.words.join(" ")} className="rf-tab">
            <span><b>{String(i + 1).padStart(2, "0")}</b> {r.tab}</span>
            <i>{i === index && revealed && <em onAnimationEnd={next} style={{ animationDuration: `${ROLE_HOLD_MS}ms`, animationPlayState: paused ? "paused" : "running" }} />}</i>
          </button>
        ))}
        <button type="button" onClick={() => setHeld((v) => !v)} aria-label={held ? "Resume changing roles" : "Pause changing roles"} className="rf-pause">{held ? "▶" : "❚❚"}</button>
      </div>
    </div>
  );
}
