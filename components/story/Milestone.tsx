import type { StoryEntry } from "@/lib/data";

/** One entry in the story list. Every entry shows its full details; the ones you are not on are faded. */
export function Milestone({ entry, active }: { entry: StoryEntry; active: boolean }) {
  return (
    <li className={`relative h-[var(--row)] max-w-[34rem] pr-4 transition-opacity duration-500 ${active ? "opacity-100" : "opacity-45"}`}>
      <p className="story-date">{entry.range}</p>
      <h3 className="mt-1.5 text-[clamp(1.35rem,1.75vw,2.05rem)] font-semibold leading-[1.2] tracking-[-0.02em]">{entry.title}</h3>
      <p className="mt-1 text-[clamp(0.875rem,0.9vw,1.03rem)] font-medium leading-snug opacity-80">{entry.org}</p>
      <ul className="mt-3 space-y-2 text-[clamp(0.8125rem,0.82vw,0.95rem)] leading-[1.6] opacity-85">
        {entry.points.map((point) => (
          <li key={point} className="flex gap-2.5"><span aria-hidden className="text-[var(--muted)]">–</span><span>{point}</span></li>
        ))}
      </ul>
    </li>
  );
}
