/** The numbers behind the ring of reels. Pure functions only. */

export const MIN_RING = 6; // fewer cards than this do not make a ring
export const STEP_VH = 70; // how much scrolling turns the ring by one reel
const GAP = 18; // px between neighbouring cards
const MIN_CARD_H = 200;
const MAX_CARD_H = 560;
const CHROME_H = 270; // menu, caption and timeline, which share the screen with the ring

export interface RingGeometry {
  readonly cardW: number;
  readonly cardH: number;
  readonly step: number; // degrees between cards
  readonly radius: number;
  readonly perspective: number;
}

/** The ring that fits this screen, or null if it would be too small to be worth showing. */
export function ringGeometry(vw: number, vh: number, count: number): RingGeometry | null {
  if (count < MIN_RING) return null;
  const tallest = Math.min(MAX_CARD_H, vh - CHROME_H);
  const cardW = Math.round(Math.min((tallest * 9) / 16, vw * 0.56));
  const cardH = Math.round((cardW * 16) / 9);
  if (cardH < MIN_CARD_H) return null;
  const radius = Math.round(cardW / 2 / Math.tan(Math.PI / count) + GAP);
  return { cardW, cardH, step: 360 / count, radius, perspective: Math.max(1100, Math.round(radius * 2.4)) };
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Rests on each reel for part of the scroll, then turns smoothly to the next. */
export function plateau(t: number): number {
  const whole = Math.floor(t);
  const x = clamp01((t - whole - 0.22) / 0.56);
  return whole + x * x * (3 - 2 * x);
}

/** How many places card `i` is from the front, going the short way round. */
export function distanceFromFront(i: number, turn: number, count: number): number {
  const raw = (((i - turn) % count) + count) % count;
  return Math.min(raw, count - raw);
}
