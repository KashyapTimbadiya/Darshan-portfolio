/** Sizes for the laptop showroom. Pure functions only. */

/** Everything behind the laptop: the colour wash, the halo round its base, the giant project name and the shadow under it. Set to false for a plain background. */
export const SHOW_STAGE_EFFECTS: boolean = true;
export const STEP_VH = 90; // how much scrolling moves on by one project
export const WIDE_FROM = 1024; // from here the words sit beside the laptop
const MIN_LAPTOP = 290;
const MAX_LAPTOP = 880;
export const BASE_ROOM = 0.27; // how far the base shows below the screen, for each pixel of width
const HEIGHT_PER_WIDTH = 0.625 + BASE_ROOM + 0.03; // screen, base and bezel
const MENU = 92;
const DOCK = 118;
const WORDS_BELOW = 232; // on narrow screens
const SIDE = 560; // words and margins beside the laptop on wide screens

export interface LaptopGeometry {
  readonly width: number;
  readonly wide: boolean;
}

/** The laptop that fits this screen, or null if it would be too small to enjoy. */
export function laptopGeometry(vw: number, vh: number): LaptopGeometry | null {
  const wide = vw >= WIDE_FROM;
  const byHeight = (vh - MENU - DOCK - (wide ? 40 : WORDS_BELOW)) / HEIGHT_PER_WIDTH;
  const byWidth = wide ? vw - SIDE : vw * 0.84;
  const width = Math.round(Math.min(byHeight, byWidth, MAX_LAPTOP));
  return width < (wide ? 440 : MIN_LAPTOP) ? null : { width, wide };
}

/** How full the dock's line for project `i` is. */
export const dockProgress = (position: number, i: number): number => Math.min(1, Math.max(0, position - i + 0.5));
