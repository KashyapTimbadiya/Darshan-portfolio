import { motion } from "motion/react";

/** A short chapter of the story, set to one side so the eye zig-zags down the page. */
export function CaseText({ heading, text, side }: { heading: string; text: string; side: "left" | "right" }) {
  return (
    <section className="gd-wide py-16 sm:py-24">
      <motion.div className={`max-w-3xl ${side === "right" ? "lg:ml-[42%]" : "lg:ml-[17%]"}`} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.85, ease: [0.2, 0.8, 0.2, 1] }}>
        <h2 className="gd-mono text-[11px] font-bold text-[var(--gd-accent)]">{heading}</h2>
        <p className="mt-4 leading-[1.4] tracking-[-0.01em]" style={{ fontSize: "clamp(1.35rem, 2.3vw, 2.1rem)" }}>{text}</p>
      </motion.div>
    </section>
  );
}
