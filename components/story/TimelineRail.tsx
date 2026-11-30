const TAIL = "28vh"; // how far the marker carries on below the last entry
const DOT_Y = 19; // px from the top of a row to the marker's centre (level with the entry title's top)
const TRAVELLED = `calc(var(--pos) * var(--row) + var(--tail) * ${TAIL})`;

/**
 * The line beside the milestones. It starts at the first entry and darkens down to a marker that follows your
 * scroll; on the last entry it carries on down the pale track, which runs to the bottom of the list.
 * It lives inside the moving list and reads `--row`, `--pos` and `--tail` from it, so they always move together.
 */
export function TimelineRail({ count }: { count: number }) {
  return (
    <li aria-hidden className="pointer-events-none absolute left-[-32px] top-0 w-0">
      <span className="absolute -left-px w-[2px] bg-[var(--line)]" style={{ top: DOT_Y, height: `calc(${count - 1} * var(--row) + 100vh)` }} />
      <span className="absolute -left-px w-[2px] bg-[var(--fg)]" style={{ top: DOT_Y, height: TRAVELLED }} />
      <span className="absolute -left-[8px] -mt-[8px] size-4 will-change-transform" style={{ top: DOT_Y, transform: `translateY(${TRAVELLED})` }}>
        <span className="absolute inset-0 rounded-full bg-[var(--fg)] shadow-[0_0_0_7px_color-mix(in_srgb,var(--fg)_10%,transparent)]" />
      </span>
    </li>
  );
}
