/** The film that opens the site, also played by the Film button. */
export const FILM_SRC = "/intro/intro.mp4";
export const FILM_SECONDS = 30;

/** Where each scene of the film starts, in seconds, for the player's timeline. */
export const FILM_CHAPTERS: readonly { readonly at: number; readonly name: string }[] = [
  { at: 0, name: "Open" },
  { at: 2.5, name: "Hello" },
  { at: 4, name: "Next gen" },
  { at: 6, name: "Portrait" },
  { at: 8, name: "R.I.P." },
  { at: 12, name: "AI first" },
  { at: 14, name: "Full stack" },
  { at: 17, name: "Selected work" },
  { at: 21, name: "Motion" },
  { at: 23.5, name: "Student" },
  { at: 25.5, name: "AI speed" },
  { at: 28.5, name: "Signature" },
];

export const chapterAt = (seconds: number) => [...FILM_CHAPTERS].reverse().find((c) => seconds >= c.at) ?? FILM_CHAPTERS[0];

/** 7.4 -> "00:07" */
export function clockTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
