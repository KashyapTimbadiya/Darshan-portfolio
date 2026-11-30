// Timing and geometry for the flip-stack calendar. Everything the motion depends on lives here.

export const SHEET_H = 128; // px — fixed, so role names of different lengths never change the card size
export const SHEET_RADIUS = 18; // px

export const HOLD_MS = 3200; // each role stays on screen this long
export const FLIP_S = 0.8; // seconds the physical flip takes

export const PAPER = "#fbfaf6";
export const PAPER_BACK = "#ebe8df"; // the blank back of a sheet
export const PAPER_EDGES = [
  { offset: 10, color: "#f4f2ea" },
  { offset: 7, color: "#ece9e0" },
  { offset: 4, color: "#f4f2ea" },
] as const;

// One flip, as keyframes on a shared 0..1 clock.
//   0 → .2   the free edge peels up off the stack (12°) and the sheet lifts slightly toward you
//  .2 → .6   it swings up toward the viewer and over the rings
//  .6 → 1    it carries on over the top and fades out of view
export const FLIP_TIMES = [0, 0.2, 0.6, 1] as const;
export const FLIP_ROTATE = [0, 12, 100, 180] as const;
export const FLIP_LIFT_SCALE = [1, 1.025, 1.025, 1] as const; // the sheet rises toward the viewer, then is gone
export const FLIP_EASE = [
  [0.3, 0, 0.4, 1], // lift: soft start
  [0.5, 0.05, 0.5, 0.95], // swing: accelerates, then eases
  [0.2, 0.5, 0.3, 1], // carry-over: settles out of view
] as const;

// The lower half of the sheet lags and curls ahead of the upper half, so the paper visibly bends.
export const CURL_TIMES = [0, 0.2, 0.45, 0.75, 1] as const;
export const CURL_ROTATE = [0, 10, 26, 10, 0] as const;
