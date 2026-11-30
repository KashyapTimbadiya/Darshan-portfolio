import { FRAME_H, FRAME_W } from "../doors/units";
import type { DoorRect } from "./zoom-math";

export interface StageLayout {
  readonly view: { readonly width: number; readonly height: number };
  readonly floorY: number;
  readonly doors: readonly DoorRect[];
}

const clamp = (min: number, value: number, max: number): number => Math.min(max, Math.max(min, value));
const MD = 768; // the breakpoint where the home page changes its door width

/**
 * Where the doors stand on the full-screen stage. It uses the same sizes as the row on the home page, so
 * that when the stage fades away the real doors are exactly underneath.
 */
export function stageLayout(width: number, height: number, count: number, pageWidth: number = width): StageLayout {
  const gap = clamp(10, width * 0.025, 46);
  const doorW = width >= MD ? clamp(200, width * 0.142, 262) : Math.min(262, (width - 40 - (count - 1) * gap) / count);
  const doorH = (doorW * FRAME_H) / FRAME_W;
  const floorY = Math.round(Math.max(height * 0.92, Math.min(height - 4, doorH + 90)));
  const left = (pageWidth - (count * doorW + (count - 1) * gap)) / 2; // centred like the page, which excludes the scrollbar
  const doors = Array.from({ length: count }, (_, i) => ({ left: left + i * (doorW + gap), top: floorY - doorH, width: doorW, height: doorH }));
  return { view: { width, height }, floorY, doors };
}

/** The layout for the window as it is now. */
export const currentStageLayout = (count: number): StageLayout =>
  stageLayout(window.innerWidth, window.innerHeight, count, document.body.getBoundingClientRect().width); // the body excludes the scrollbar gutter
