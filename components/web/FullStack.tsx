"use client";

import { HoverLetters } from "@/components/fx/HoverLetters";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { LAYERS, type LayerId } from "@/lib/web-work";
import { StackScene } from "./StackScene";
import { useOnScreen } from "./use-on-screen";

// the journey of one request: which layer is busy, and what is happening there
const JOURNEY: readonly { layer: LayerId; text: string }[] = [
  { layer: "front", text: "A visitor clicks: the page sends a request" },
  { layer: "back", text: "The REST API receives it and checks it" },
  { layer: "data", text: "The database is asked for the rows" },
  { layer: "back", text: "The back end shapes the answer" },
  { layer: "front", text: "The page updates in front of the visitor" },
];
const STEP_MS = 900;

/** The three layers of a website pulled apart, with data moving between them. You can send a request through. */
export function FullStack() {
  const reduced = usePrefersReducedMotion();
  const section = useRef<HTMLElement>(null);
  const seen = useOnScreen(section, 0.15);
  const [chosen, setChosen] = useState<LayerId>("front");
  const [step, setStep] = useState<number | null>(null); // null: no request on its way
  const sending = step !== null && step < JOURNEY.length;
  const active: LayerId = sending ? JOURNEY[step].layer : chosen;
  const layer = LAYERS.find((l) => l.id === active) ?? LAYERS[0];

  useEffect(() => {
    if (!sending) return;
    const timer = window.setTimeout(() => setStep((s) => (s === null ? null : s + 1)), reduced ? 0 : STEP_MS);
    return () => window.clearTimeout(timer);
  }, [sending, step, reduced]);

  return (
    <section ref={section} aria-labelledby="wd-stack-title" className={`wd-wide overflow-x-clip py-20 ${seen ? "" : "wd-still"}`}>
      <motion.div className="mx-auto max-w-[1240px] text-center" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <h2 id="wd-stack-title" className="text-[clamp(2.2rem,5vw,4.4rem)] font-bold tracking-[-0.03em]"><HoverLetters text="Front end to database" /></h2>
        <p className="mx-auto mt-2 max-w-md text-[var(--muted)]">Pick a layer, or send a request and watch it travel down and back.</p>
      </motion.div>
      <div className="mx-auto mt-8 grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        <StackScene active={active} sending={sending} onPick={(id) => { setChosen(id); setStep(null); }} />
        <div>
          <div role="group" aria-label="Layers" className="flex flex-wrap gap-2">
            {LAYERS.map((l) => (
              <button key={l.id} type="button" aria-pressed={l.id === active} onClick={() => { setChosen(l.id); setStep(null); }} className="relative cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold">
                {l.id === active && <motion.span layoutId="wd-layer-pill" className="absolute inset-0 rounded-full" style={{ background: l.color }} transition={{ type: "spring", stiffness: 340, damping: 28 }} />}
                <span className={`relative ${l.id === active ? "text-white" : ""}`}>{l.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 min-h-[150px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={layer.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
                <p className="max-w-md text-lg leading-relaxed">{layer.detail}</p>
                <ul aria-label={`${layer.name} tools`} className="mt-4 flex flex-wrap gap-2">
                  {layer.tools.map((tool, i) => <motion.li key={tool} initial={{ opacity: 0, scale: 0.4, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.05 * i, type: "spring", stiffness: 300, damping: 16 }} className="rounded-xl border bg-[var(--wd-panel)] px-3.5 py-2 text-sm font-semibold" style={{ borderColor: layer.color }}>{tool}</motion.li>)}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 rounded-2xl bg-[var(--wd-code)] p-4 text-[#dfe3ff] shadow-xl">
            <button type="button" onClick={() => { if (!sending) setStep(0); }} aria-disabled={sending} className="wd-label cursor-pointer rounded-full bg-white px-4 py-2.5 text-[11px] font-bold text-[#14151c] transition-transform hover:scale-105 aria-disabled:cursor-default aria-disabled:opacity-60">{sending ? "On its way…" : step === null ? "▶ Send a request" : "↻ Send again"}</button>
            <ol aria-live="polite" className="wd-code-font mt-3 min-h-[118px] space-y-1.5 text-[12px] leading-snug">
              {JOURNEY.slice(0, step === null ? 0 : step + 1).map((entry, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
                  <span style={{ color: i < (step ?? 0) ? "#6fe0ab" : "#ffd479" }}>{i < (step ?? 0) ? "✓" : "●"}</span><span>{entry.text}</span>
                </motion.li>
              ))}
              {step === null && <li className="text-white/45">Waiting for a request…</li>}
            </ol>
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">An illustration: nothing is sent anywhere.</p>
        </div>
      </div>
    </section>
  );
}
