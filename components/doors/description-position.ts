import type { CSSProperties } from "react";

// All in CSS, from the row's --door-w and --door-gap, so it stays right at every width.
const OFFSET = "clamp(14px, calc((100vw - 700px) * 0.13), 150px)"; // breathing room between the door and its text
const MAX_WIDTH = "28rem";
const PITCH = "(var(--door-w) + var(--door-gap))";
const SPARE = "((100vw - 3 * var(--door-w) - 2 * var(--door-gap)) / 2)"; // page margin beside the row of doors

/**
 * Where a door's description goes. The door itself never moves: the text sits to its right, except for the
 * last door, which has no room there, so its text sits to the left.
 */
export function descriptionPosition(index: number, count: number): CSSProperties {
  const last = index === count - 1;
  const slotsBeside = last ? count - 1 : count - 1 - index; // door slots the text can cover on that side
  const width = `min(${MAX_WIDTH}, calc(${slotsBeside} * ${PITCH} + ${SPARE} - ${OFFSET} - 28px))`;
  // level with the reference on wide screens; lower on narrow ones, where the text wraps and needs the height
  const bottom = "clamp(28px, calc((100vw - 700px) * 0.5), calc(var(--door-w) * 0.7))";
  return last
    ? { bottom, width, right: `calc(var(--door-w) + ${OFFSET})` }
    : { bottom, width, left: `calc(${index} * ${PITCH} + var(--door-w) + ${OFFSET})` };
}
