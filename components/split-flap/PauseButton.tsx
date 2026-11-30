interface PauseButtonProps {
  held: boolean;
  onToggle: () => void;
}

/**
 * Pause control for keyboard and touch users (WCAG 2.2.2). It is invisible until it has keyboard focus,
 * and visible while the roles are paused. It never leaves its place, so focusing it can't move the page.
 * Its accessible name stays "Pause roles"; `aria-pressed` carries the state.
 */
export function PauseButton({ held, onToggle }: PauseButtonProps) {
  const hidden = held ? "" : "pointer-events-none opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100";
  return (
    <button
      type="button"
      aria-label="Pause roles"
      aria-pressed={held}
      onClick={onToggle}
      className={`mono absolute -bottom-9 left-1 z-20 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-[10px] text-[var(--muted)] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 ${hidden}`}
    >
      <span aria-hidden>{held ? "Paused — tap to resume" : "Pause roles"}</span>
    </button>
  );
}
