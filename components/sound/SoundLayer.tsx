"use client";

import { useEffect } from "react";
import { getIntroPhase, subscribeIntro } from "@/lib/intro-store";
import { forgetVisitorScroll, notePageMoved, noteVisitorScroll, playSound, setQuiet, unlockSound } from "@/lib/sound/engine";
import { usePageSounds } from "./use-page-sounds";

// What counts as something to press. data-sound can hold: "none" (no sounds from here), "own" (it plays its
// own sound when pressed), "no-hover", or "step" (a choice in a list).
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
const PRESSABLE = "a[href], button, [role='button'], summary";
const pressable = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>(PRESSABLE) : null);

/** One set of listeners that gives every link and button on the site the same quiet hover and click. */
export function SoundLayer() {
  usePageSounds();
  useEffect(() => {
    const followIntro = () => {
      const phase = getIntroPhase();
      setQuiet("intro", phase === "playing");
      if (phase === "revealing") playSound("reveal");
    };
    followIntro();
    const unsubscribe = subscribeIntro(followIntro);

    // what counts as the visitor scrolling, for the sounds that follow scrolling
    const onKey = (e: KeyboardEvent) => { if (SCROLL_KEYS.has(e.key)) noteVisitorScroll(); };
    const onDrag = (e: PointerEvent) => { if (e.buttons !== 0) noteVisitorScroll(); };
    window.addEventListener("wheel", noteVisitorScroll, { passive: true });
    window.addEventListener("touchmove", noteVisitorScroll, { passive: true });
    window.addEventListener("pointermove", onDrag, { passive: true });
    window.addEventListener("keydown", onKey);

    window.addEventListener("scroll", notePageMoved, { capture: true, passive: true }); // capture: inner scrollers too

    const onClick = (e: MouseEvent) => {
      const element = pressable(e.target);
      if (element) forgetVisitorScroll();
      if (!element || element.closest("[data-sound~='none'], [data-sound~='own']") || element.getAttribute("aria-disabled") === "true") return;
      playSound(element.closest("[data-sound~='step']") ? "step" : "click");
    };
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !canHover.matches) return;
      const element = pressable(e.target);
      // only on arriving: moving about inside the same button says nothing more
      if (!element || (e.relatedTarget instanceof Node && element.contains(e.relatedTarget))) return;
      if (!element.closest("[data-sound~='none'], [data-sound~='no-hover']")) playSound("hover");
    };

    // a finger only counts as a tap once it lifts, so "pointerup" is needed as well as "pointerdown"
    const unlockEvents = ["pointerdown", "pointerup", "keydown", "touchend"] as const;
    unlockEvents.forEach((name) => window.addEventListener(name, unlockSound, { capture: true, passive: true }));
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener("scroll", notePageMoved, { capture: true });
      window.removeEventListener("wheel", noteVisitorScroll);
      window.removeEventListener("touchmove", noteVisitorScroll);
      window.removeEventListener("pointermove", onDrag);
      window.removeEventListener("keydown", onKey);
      unlockEvents.forEach((name) => window.removeEventListener(name, unlockSound, { capture: true }));
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);
  return null;
}
