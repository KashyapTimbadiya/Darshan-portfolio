import { useSyncExternalStore } from "react";

/**
 * Where the opening film has got to. It lives in this module, not in React state, so it starts again on every
 * full page load (a reload) and never replays while moving between pages.
 */
export type IntroPhase = "playing" | "revealing" | "done";

let phase: IntroPhase = "playing";
const listeners = new Set<() => void>();

export const getIntroPhase = (): IntroPhase => phase;
const serverPhase = (): IntroPhase => "playing"; // so the server's page and the first browser render match

export function setIntroPhase(next: IntroPhase): void {
  if (next === phase) return;
  phase = next;
  listeners.forEach((listener) => listener());
}

export function subscribeIntro(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const useIntroPhase = (): IntroPhase => useSyncExternalStore(subscribeIntro, getIntroPhase, serverPhase);

/** True once the website is being uncovered: the moment for entrance animations to start. */
export const useIntroRevealed = (): boolean => useIntroPhase() !== "playing";
