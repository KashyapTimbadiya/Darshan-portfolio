/**
 * Looks a visitor can try on the monitor. They are live previews made with CSS filters, laid over the finished
 * reel: a way to play with colour, not the grade the reel was delivered with.
 */
export interface Look {
  readonly id: string;
  readonly name: string;
  readonly filter: string;
  /** A wash of colour laid over the picture, if any. */
  readonly wash?: string;
  readonly grain?: boolean;
  readonly scanlines?: boolean;
  /** Two colours for the look's swatch. */
  readonly swatch: readonly [string, string];
}

export const LOOKS: readonly Look[] = [
  { id: "as-cut", name: "As delivered", filter: "none", swatch: ["#a995ff", "#7fb4ff"] },
  { id: "teal", name: "Teal & orange", filter: "saturate(1.3) contrast(1.1)", wash: "linear-gradient(160deg, rgba(0,150,170,.32), transparent 45%, rgba(255,140,40,.3))", swatch: ["#1b8a99", "#f08a3c"] },
  { id: "mono", name: "Noir", filter: "grayscale(1) contrast(1.35) brightness(.95)", grain: true, swatch: ["#111111", "#d8d8d8"] },
  { id: "film", name: "Warm film", filter: "sepia(.38) saturate(1.25) contrast(1.06)", wash: "radial-gradient(75% 60% at 50% 45%, transparent 40%, rgba(40,15,0,.55))", grain: true, swatch: ["#c9873e", "#5b2c12"] },
  { id: "vhs", name: "VHS '94", filter: "saturate(1.6) contrast(1.15) hue-rotate(-6deg) blur(.5px)", scanlines: true, swatch: ["#ff3d7f", "#3df0ff"] },
];
