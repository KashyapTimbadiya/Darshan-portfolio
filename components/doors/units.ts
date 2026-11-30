// The door is drawn to the reference's measurements in a 262 x 588 box and scales as one piece:
// `u(px)` turns a measurement from that drawing into container-width units.
export const FRAME_W = 262;
export const FRAME_H = 588;
export const u = (px: number): string => `${((px / FRAME_W) * 100).toFixed(3)}cqw`;
export const ARCH = "999px 999px 0 0";
