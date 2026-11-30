import { motion, useTransform, type MotionValue } from "motion/react";
import type { WebProject } from "@/lib/web-work";
import { dockProgress } from "./showroom-math";

interface ProjectDockProps {
  readonly projects: readonly WebProject[];
  readonly index: number;
  readonly position: MotionValue<number>;
  readonly onSelect: (index: number) => void;
}

/** A dock of the projects: the one showing stands taller, and its line fills as you scroll through it. */
export function ProjectDock({ projects, index, position, onSelect }: ProjectDockProps) {
  return (
    <nav aria-label="Projects" className="mx-auto flex w-fit items-end gap-2 rounded-2xl border border-[var(--line)] bg-[var(--nav)] p-2 shadow-xl backdrop-blur-md sm:gap-3">
      {projects.map((project, i) => <DockItem key={project.slug} project={project} i={i} active={i === index} position={position} onSelect={onSelect} />)}
    </nav>
  );
}

function DockItem({ project, i, active, position, onSelect }: { project: WebProject; i: number; active: boolean; position: MotionValue<number>; onSelect: (i: number) => void }) {
  const fill = useTransform(position, (p) => dockProgress(p, i));
  return (
    <motion.button type="button" onClick={() => onSelect(i)} aria-current={active ? "true" : undefined} aria-label={project.name} className="group cursor-pointer" whileHover={{ y: -7, scale: 1.08 }} whileTap={{ scale: 0.95 }} animate={{ y: active ? -4 : 0 }} transition={{ type: "spring", stiffness: 340, damping: 18 }}>
      <span className="relative block aspect-[16/10] w-[64px] overflow-hidden rounded-lg sm:w-[96px]" style={{ boxShadow: active ? `0 0 0 2px ${project.accent}, 0 8px 20px -6px ${project.accent}` : "0 0 0 1px var(--line)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a tiny thumbnail of the poster already on the page */}
        <img src={project.poster} alt="" draggable={false} className={`h-full w-full object-cover transition duration-300 ${active ? "" : "opacity-60 saturate-50 group-hover:opacity-100 group-hover:saturate-100"}`} />
      </span>
      <span aria-hidden className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-[var(--line)]"><motion.span className="block h-full origin-left" style={{ scaleX: fill, background: project.accent }} /></span>
    </motion.button>
  );
}
