export { PAPER } from "../flip-calendar/constants";

/** Edge shades of the sheets beneath, nearest first: each a touch deeper than the one above it. */
export const LAYER_SHADES = ["#f3f0e8", "#ebe7dd", "#e3dfd3"] as const;
export const LAYER_EDGE = "#d9d5c9";

export const MAX_PEEK = 3;
export const PEEK_ROTATE = [0.6, -0.9, 1.1] as const; // degrees, per sheet beneath
export const PEEK_Y = 4; // px per sheet beneath
export const PEEK_X = 1;
export const SHEET_RADIUS = 14;
export const PEEK_ROOM = MAX_PEEK * PEEK_Y + 4; // space reserved under the pile so nothing shifts layout
