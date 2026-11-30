/** The ruled caption that introduces each figure: number, name, a line, and what is in it. */
export function FigureHeader({ figure, name, note }: { figure: string; name: string; note: string }) {
  return (
    <div className="gd-wide flex items-center gap-3.5">
      <span className="gd-mono shrink-0 bg-[var(--fg)] px-2.5 py-1.5 text-[10.5px] font-bold text-[var(--bg)]">Fig. {figure}</span>
      <h3 className="gd-mono text-[10.5px] text-[var(--muted)]">{name}</h3>
      <span aria-hidden className="h-px min-w-6 flex-1 bg-[var(--line)]" />
      <span className="gd-mono shrink-0 text-[10.5px] text-[var(--muted)]">{note}</span>
    </div>
  );
}
