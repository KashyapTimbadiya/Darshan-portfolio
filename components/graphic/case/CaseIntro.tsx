import { motion } from "motion/react";
import type { CaseStudy } from "@/lib/graphic-work";

const rise = { initial: { opacity: 0, y: 34 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true } /* show as soon as any of it is on screen, so no blank strip waits under the title */, transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] as const } };

/** The opening statement beside its info box, then the number tiles. `designs` is how many real pieces there are. */
export function CaseIntro({ study, designs }: { study: CaseStudy; designs: number }) {
  const tiles: readonly (readonly [string, string])[] = [...study.stats, ["Designs shown", designs > 0 ? String(designs).padStart(2, "0") : "—"]];
  return (
    <section className="gd-wide pb-20 pt-6 sm:pb-24 sm:pt-8">
      <div className="grid items-start gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <motion.p {...rise} className="font-bold leading-[1.18] tracking-[-0.025em]" style={{ fontSize: "clamp(1.5rem, 2.8vw, 2.7rem)" }}>{study.lead}</motion.p>
        <motion.div {...rise}>
          <dl className="grid grid-cols-[7.5rem_1fr] gap-y-3 border border-[var(--line)] bg-[var(--card)] p-5 text-sm">
            {study.facts.map(([name, value]) => (
              <div key={name} className="contents"><dt className="gd-mono pt-0.5 text-[10.5px] text-[var(--muted)]">{name}</dt><dd className="font-medium leading-snug">{value}</dd></div>
            ))}
          </dl>
          {study.link && <a href={study.link.href} target="_blank" rel="noopener noreferrer" className="gd-mono mt-3 inline-block border border-[var(--fg)] px-4 py-3 text-[11px] font-bold hover:bg-[var(--fg)] hover:text-[var(--bg)]">{study.link.label} ↗</a>}
        </motion.div>
      </div>

      <ul className="mt-20 grid grid-cols-2 border-t border-[var(--line)] lg:grid-cols-4">
        {tiles.map(([name, value], i) => (
          <motion.li key={name} {...rise} transition={{ ...rise.transition, delay: i * 0.08 }} className="group relative border border-transparent px-4 py-6 transition-colors hover:border-[var(--gd-accent)] hover:bg-[color-mix(in_srgb,var(--gd-accent)_9%,transparent)] sm:px-6">
            <p className="gd-mono flex justify-between gap-2 text-[10.5px] text-[var(--muted)] group-hover:text-[var(--gd-accent)]"><span>{name}</span><span aria-hidden className="opacity-60">{String(i + 1).padStart(2, "0")}</span></p>
            <p className="mt-6 font-extrabold leading-none tracking-[-0.04em] tabular-nums group-hover:text-[var(--gd-accent)]" style={{ fontSize: "clamp(2.8rem, 6vw, 5.5rem)" }}>{value}</p>
            {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((spot) => <i key={spot} aria-hidden className={`absolute h-2 w-2 border border-[var(--gd-accent)] bg-[var(--bg)] opacity-0 group-hover:opacity-100 ${spot}`} />)}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
