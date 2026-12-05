/**
 * The reels on the Video Editor page come from this file, in the order they first play. Any number works: one,
 * five or fifty. The timeline scrolls and zooms, the clip bin scrolls and can be searched, and the credits list
 * every client named here.
 *
 * TO ADD A REEL
 * 1. Put the video and a still picture of it in public/work/video/ (for example promo-1.mp4 and promo-1.jpg).
 *    Best: MP4 (H.264), vertical 9:16, 720x1280, a few MB each. Large files make scrubbing slow.
 * 2. Add one line to REELS below:
 *      { src: "/work/video/promo-1.mp4", poster: "/work/video/promo-1.jpg", title: "...", client: "...", kind: "Promo", seconds: 30 },
 *
 * `seconds` is the reel's length. It sizes the clip on the timeline before the video has loaded; leave it out and
 * the clip starts at a guessed length and corrects itself once the video loads.
 * Only name clients whose work you are allowed to show.
 */
export interface Reel {
  readonly src: string;
  readonly poster: string;
  readonly title: string;
  readonly client: string;
  readonly kind: string;
  readonly seconds?: number;
}

export const REELS: readonly Reel[] = [
  { src: "/work/video/lamensa-reel.mp4", poster: "/work/video/lamensa-reel.jpg", title: "La Mensa", client: "La Mensa", kind: "Instagram reel", seconds: 14.28 },
  { src: "/work/video/chhath-puja.mp4", poster: "/work/video/chhath-puja.jpg", title: "Chhath Puja", client: "Cultural event", kind: "Event reel", seconds: 24.08 },
  { src: "/work/video/la-mensa-diwali.mp4", poster: "/work/video/la-mensa-diwali.jpg", title: "Sham-e-Dostana", client: "La Mensa", kind: "Event reel", seconds: 37.48 },
  { src: "/work/video/chetan-sakariya.mp4", poster: "/work/video/chetan-sakariya.jpg", title: "Chetan Sakariya", client: "ShaktiMind", kind: "Sports", seconds: 41.67 },
  { src: "/work/video/viarra-plates.mp4", poster: "/work/video/viarra-plates.jpg", title: "Viarra Dinnerware", client: "Viarra", kind: "Promo", seconds: 45 },
];

/** The tools named in the end credits. */
export const EDIT_TOOLS: readonly { readonly name: string; readonly note: string }[] = [
  { name: "CapCut", note: "Main editor" },
  { name: "VN", note: "Mobile edits" },
  { name: "Premiere Pro", note: "Learning" },
  { name: "After Effects", note: "Learning" },
];

export const FPS = 30;
const GUESS_SECONDS = 30; // a reel's length until its video says otherwise

/** How long a reel lasts: what its video reported, else what REELS says, else a guess. */
export const lengthOf = (reel: Reel, learned?: number): number => learned ?? reel.seconds ?? GUESS_SECONDS;

export const pad = (n: number): string => String(n).padStart(2, "0");

/** Seconds as an editor's timecode, HH:MM:SS:FF. */
export function timecode(seconds: number): string {
  const whole = Math.max(0, seconds);
  const frames = Math.floor((whole % 1) * FPS);
  const s = Math.floor(whole);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frames)}`;
}

/** Each client once, in the order they first appear. */
export const clientsOf = (reels: readonly Reel[]): string[] => [...new Set(reels.map((r) => r.client))];
