"use client";

import { useFilm } from "./FilmProvider";

/** The "Film" button in the top bar. */
export function FilmButton({ onBeforeOpen }: { onBeforeOpen?: () => void }) {
  const { open } = useFilm();
  return (
    <button
      type="button"
      data-sound="own"
      aria-haspopup="dialog"
      onClick={() => {
        if (!onBeforeOpen) { open(); return; }
        // An open mobile menu has to close and release its scroll lock before the player takes its own,
        // so the player opens a moment later (still soon enough after the tap to be allowed sound).
        onBeforeOpen();
        window.setTimeout(open, 0);
      }}
      className="film-button group"
    >
      <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-[var(--accent)] text-[8px] text-[var(--bg)] transition-transform duration-300 group-hover:scale-125">▶</span>
      Film
    </button>
  );
}
