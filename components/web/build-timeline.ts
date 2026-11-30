/**
 * The live build window's story, told by a single number: the tick. Everything on screen is worked out from
 * it, so pausing, replaying and reduced motion are all just a matter of which tick is showing.
 */
export const BUILD_LINES = [
  { code: '<Navbar brand="Studio" />', piece: "nav" },
  { code: "<h1>Ideas, shipped.</h1>", piece: "headline" },
  { code: "<Button>Start now</Button>", piece: "button" },
  { code: '<Cards from="/api/work" />', piece: "cards" },
  { code: "await deploy();", piece: "deploy" },
] as const;

export type Piece = (typeof BUILD_LINES)[number]["piece"];

export const TICK_MS = 34;
const LINE_PAUSE = 9; // ticks between one line and the next
const CURSOR_AT = 4; // ticks after the typing ends
const CLICK_AT = CURSOR_AT + 26;
const TOAST_AT = CLICK_AT + 8;
const HOLD = 96;

const lineEnds = BUILD_LINES.reduce<number[]>((ends, line) => [...ends, (ends.at(-1) ?? -LINE_PAUSE) + LINE_PAUSE + line.code.length], []);
const typedBy = lineEnds[lineEnds.length - 1];
export const LAST_TICK = typedBy + TOAST_AT + HOLD;
/** The finished picture, shown when nothing should move. */
export const FINAL_TICK = typedBy + TOAST_AT + 1;

export function frameAt(tick: number) {
  const lines = BUILD_LINES.map((line, i) => {
    const start = lineEnds[i] - line.code.length;
    return line.code.slice(0, Math.max(0, tick - start));
  });
  const built = new Set<Piece>(BUILD_LINES.filter((_, i) => tick >= lineEnds[i]).map((line) => line.piece));
  const writing = lines.reduce((last, text, i) => (text ? i : last), 0);
  const after = tick - typedBy;
  return { lines, built, writing, pointing: after >= CURSOR_AT, pressed: after >= CLICK_AT && after < CLICK_AT + 6, clicked: after >= CLICK_AT, shipped: after >= TOAST_AT };
}
