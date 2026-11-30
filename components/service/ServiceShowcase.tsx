"use client";

import { motion, type Variants } from "motion/react";
import { DOORS, type ServicePageData } from "@/lib/data";

const EASE = [0.2, 0.8, 0.2, 1] as const;

// The intro plays top to bottom, starting just as the doorway light clears.
const intro: Variants = { hidden: {}, shown: { transition: { delayChildren: 0.2, staggerChildren: 0.09 } } };
const rise: Variants = { hidden: { opacity: 0, y: 34 }, shown: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } } };
const grow: Variants = { hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 0.9, ease: EASE } } };

/** The details behind a door: heading, what is included, then the projects, each arriving in turn. */
export function ServiceShowcase({ data }: { data: ServicePageData }) {
  const door = DOORS.find((d) => d.href === `/${data.slug}`);
  const accent = door?.color ?? "var(--fg)"; // the colour of the door you came through

  return (
    <section className="mx-auto max-w-[1226px] px-5 pb-20" style={{ paddingTop: 112 }}>
      <motion.div variants={intro} initial="hidden" animate="shown">
        <motion.span variants={rise} className="mono block text-[11px] text-[var(--muted)]">Replies within 5 hours</motion.span>
        <motion.h1 variants={rise} className="mt-3 text-[clamp(2.6rem,7vw,5.5rem)] font-bold tracking-tight">{data.heading}</motion.h1>
        <motion.span aria-hidden variants={grow} className="mt-4 block h-1.5 w-28 origin-left rounded-full" style={{ background: accent }} />
        <motion.p variants={rise} className="mt-6 max-w-lg text-lg text-[var(--muted)]">{data.intro}</motion.p>
        {door && (
          <motion.ul variants={intro} className="mt-8 flex max-w-3xl flex-wrap gap-2.5" aria-label="What is included">
            {door.points.map((point) => (
              <motion.li key={point} variants={rise} className="flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--card)] py-2 pl-2.5 pr-4 text-sm">
                <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] text-white" style={{ background: accent }}>✓</span>
                {point}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </motion.div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" style={{ perspective: 1200 }}>
        {data.projects.map((project, i) => (
          <motion.div
            key={project.name}
            initial={{ opacity: 0, y: 60, rotateX: 14 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.85, delay: 0.55 + (i % 3) * 0.12, ease: EASE }}
          >
            <article className="group relative h-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 pt-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-[0.18] transition-transform duration-500 ease-out group-hover:scale-x-100" style={{ background: accent }} />
              <p className="mono flex justify-between text-[10px] text-[var(--muted)]"><span>{project.kind}</span><span aria-hidden>{String(i + 1).padStart(2, "0")}</span></p>
              <h2 className="mt-2 text-xl font-bold">{project.name}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{project.blurb}</p>
              {project.href && <a href={project.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline">Live site ↗</a>}
            </article>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
