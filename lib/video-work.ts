/**
 * The reels on the Video Editor page come from this file. The layout is made for 10 to 12 of them.
 *
 * TO ADD YOUR REELS
 * 1. Put each video and a still picture of it in public/work/video/ (for example promo-1.mp4 and promo-1.jpg).
 *    Best: MP4 (H.264), vertical 9:16, 720x1280, a few MB each. Large files will make the page stutter.
 * 2. Replace the sample list below with one line per reel:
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

export const REELS: readonly Reel[] = Array.from({ length: SAMPLE_COUNT }, (_, i) => ({
  title: `Sample reel ${String(i + 1).padStart(2, "0")}`,
  client: "Client name",
  kind: SAMPLE_KINDS[i % SAMPLE_KINDS.length],
}));

export const pad = (n: number): string => String(n).padStart(2, "0");
