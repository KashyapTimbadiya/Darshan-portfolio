/**
 * The reels on the Video Editor page come from this file. The layout is made for 10 to 12 of them.
 *
 * TO ADD YOUR REELS
 * 1. Put each video and a still picture of it in public/work/video/ (for example promo-1.mp4 and promo-1.jpg).
 *    Best: MP4 (H.264), vertical 9:16, 720x1280, a few MB each. Large files will make the page stutter.
 * 2. Add one line per reel to REAL_REELS below. Each one takes the place of a sample:
 *      { src: "/work/video/promo-1.mp4", poster: "/work/video/promo-1.jpg", title: "...", client: "...", kind: "Promo" },
 *
 * Always add the poster: it is what shows before a video plays. A reel without `src` is drawn as a clearly
 * marked sample. Only name clients whose work you are allowed to show.
 */
export interface Reel {
  readonly src?: string;
  readonly poster?: string;
  readonly title: string;
  readonly client: string;
  readonly kind: string;
}

const SAMPLE_KINDS = ["Promo", "Instagram reel", "Sports"] as const;
const SAMPLE_COUNT = 12;

const REAL_REELS: readonly Reel[] = [
  { src: "/work/video/lamensa-reel.mp4", poster: "/work/video/lamensa-reel.jpg", title: "La Mensa", client: "La Mensa", kind: "Instagram reel" },
  { src: "/work/video/chhath-puja.mp4", poster: "/work/video/chhath-puja.jpg", title: "Chhath Puja", client: "Cultural event", kind: "Event reel" },
  { src: "/work/video/la-mensa-diwali.mp4", poster: "/work/video/la-mensa-diwali.jpg", title: "Sham-e-Dostana", client: "La Mensa", kind: "Event reel" },
  { src: "/work/video/chetan-sakariya.mp4", poster: "/work/video/chetan-sakariya.jpg", title: "Chetan Sakariya", client: "ShaktiMind", kind: "Sports" },
  { src: "/work/video/viarra-plates.mp4", poster: "/work/video/viarra-plates.jpg", title: "Viarra Dinnerware", client: "Viarra", kind: "Promo" },
];

// samples fill the places that have no reel yet
const SAMPLES: readonly Reel[] = Array.from({ length: SAMPLE_COUNT - REAL_REELS.length }, (_, i) => ({
  title: `Sample reel ${String(i + 1).padStart(2, "0")}`,
  client: "Client name",
  kind: SAMPLE_KINDS[i % SAMPLE_KINDS.length],
}));

export const REELS: readonly Reel[] = [...REAL_REELS, ...SAMPLES];

/** The next reel after `index` that has a video, going round; null if no other has one. */
export function nextWithVideo(reels: readonly Reel[], index: number): number | null {
  for (let step = 1; step < reels.length; step++) {
    const i = (index + step) % reels.length;
    if (reels[i].src) return i;
  }
  return null;
}

export const pad = (n: number): string => String(n).padStart(2, "0");
