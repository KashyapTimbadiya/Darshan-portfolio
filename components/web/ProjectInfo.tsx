import { AnimatePresence, motion, type Variants } from "motion/react";
import { pad, type WebProject } from "@/lib/web-work";

const group: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.06 } }, gone: { transition: { staggerChildren: 0.03 } } };
const line: Variants = { hidden: { opacity: 0, y: 26, filter: "blur(6px)" }, shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } }, gone: { opacity: 0, y: -18, filter: "blur(4px)", transition: { duration: 0.18 } } };

export function VisitLink({ project }: { project: WebProject }) {
  if (!project.url) return null;
  return <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn btn-solid !py-1.5">Visit live site<span aria-hidden className="grid h-8 w-8 place-items-center rounded-full text-white" style={{ background: project.accent }}>↗</span></a>;
}

/** The words for the project on the laptop; each line arrives just after the one above. */
export function ProjectInfo({ project, index, count, compact }: { project: WebProject; index: number; count: number; compact: boolean }) {
  return (
    <div data-project-words className={compact ? "h-[212px] text-center" : "min-h-[340px]"}>
      <p className="sr-only" aria-live="polite">{`Project ${index + 1} of ${count}: ${project.name}`}</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={project.slug} variants={group} initial="hidden" animate="shown" exit="gone">
          <motion.p variants={line} className={`wd-label flex items-center gap-3 text-[11px] text-[var(--muted)] ${compact ? "justify-center" : ""}`}>
            <span className="font-bold text-[var(--fg)]">{pad(index + 1)}</span><span aria-hidden className="h-px w-8" style={{ background: project.accent }} />{project.kind}
          </motion.p>
          <motion.h3 variants={line} className={`mt-2 font-bold leading-[1.04] tracking-[-0.02em] ${compact ? "text-[1.7rem]" : "text-[clamp(2.1rem,3vw,3.1rem)]"}`}>{project.name}</motion.h3>
          <motion.p variants={line} className={`mt-2 text-[var(--muted)] ${compact ? "mx-auto line-clamp-3 max-w-md text-sm" : "max-w-[40ch] text-base leading-relaxed"}`}>{project.blurb}</motion.p>
          {!compact && project.role && <motion.p variants={line} className="mt-4 text-sm"><span className="text-[var(--muted)]">My part: </span><span className="font-semibold">{project.role}</span></motion.p>}
          <ul aria-label="On this site" className="sr-only">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <motion.div variants={line} className="mt-4"><VisitLink project={project} /></motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
