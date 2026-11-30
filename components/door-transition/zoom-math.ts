import { FRAME_H, FRAME_W } from "../doors/units";

export interface DoorRect { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

// Measurements from the 262 x 588 door drawing. The aim point sits right of centre, clear of the open leaf.
const AIM = { x: 172, y: 310 } as const;
const OPENING = { width: 223, height: 569 } as const;
const OVERSHOOT = 2.1; // zoom well past "just fits", so the arched edges leave the screen

/** How to move and scale the door so its lit doorway ends up covering the whole viewport. */
export function zoomIntoDoor(rect: DoorRect, viewport: { width: number; height: number }) {
  const originX = (rect.width * AIM.x) / FRAME_W;
  const originY = (rect.height * AIM.y) / FRAME_H;
  const scale = OVERSHOOT * Math.max(
    viewport.width / ((rect.width * OPENING.width) / FRAME_W),
    viewport.height / ((rect.height * OPENING.height) / FRAME_H),
  );
  return {
    originX,
    originY,
    scale,
    x: viewport.width / 2 - (rect.left + originX),
    y: viewport.height / 2 - (rect.top + originY),
  };
}
