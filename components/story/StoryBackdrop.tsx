import type { CSSProperties } from "react";

/**
 * The colour atmosphere behind My Story: two large soft glows whose colours belong to the active chapter.
 * The colours are registered CSS properties (see globals.css), so they blend smoothly between chapters.
 * Light and dark theme place and tone the glows differently; all of that lives in the CSS.
 */
export function StoryBackdrop({ gradient }: { gradient: string }) {
  const [first, second] = gradient.split(", ");
  return (
    <div aria-hidden className="story-backdrop" style={{ "--glow-a": first, "--glow-b": second } as CSSProperties}>
      <div className="story-glows" />
    </div>
  );
}
