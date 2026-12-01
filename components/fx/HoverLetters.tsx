"use client";

import { playSound } from "@/lib/sound/engine";

// a gentle wave along the scale: up five notes and back, so running along a word sounds like a tune
const WAVE = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1] as const;

/**
 * Text whose letters each play their own note, and light up, as the mouse passes over them. Screen readers
 * get the plain text. Words stay whole, so lines wrap as usual. `from` carries the tune on from a line above.
 */
export function HoverLetters({ text, from = 0 }: { text: string; from?: number }) {
  const words = text.split(" ");
  const startOf = (w: number) => from + words.slice(0, w).join("").length;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="whitespace-nowrap">
              {Array.from(word).map((letter, i) => (
                <span key={i} className="hover-letter" onPointerEnter={(e) => { if (e.pointerType === "mouse") playSound("letter", { pitch: WAVE[(startOf(w) + i) % WAVE.length] }); }}>{letter}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
