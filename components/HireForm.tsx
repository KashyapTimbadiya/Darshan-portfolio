"use client";

import { playSound } from "@/lib/sound/engine";
import { AnimatePresence, motion } from "motion/react";
import { useReducer, useState } from "react";
import { SITE } from "@/lib/data";
import { EmailLink } from "./EmailLink";

interface State { step: number; work: string; budget: string; start: string; client: string; name: string; email: string; note: string; sent: boolean }
type Action = { type: "set"; key: keyof State; value: string } | { type: "go"; step: number } | { type: "sent" };

const init: State = { step: 0, work: "", budget: "", start: "", client: "", name: "", email: "", note: "", sent: false };
const reduce = (s: State, a: Action): State => a.type === "set" ? { ...s, [a.key]: a.value } : a.type === "go" ? { ...s, step: a.step } : { ...s, sent: true };

const STEPS = [
  { key: "work", q: "What do you need?", options: ["Website", "Graphic design", "Video editing"] },
  { key: "budget", q: "What's your budget?", options: ["$500 – $1k", "$1k – $3k", "$3k – $10k", "$10k+"] },
  { key: "start", q: "When do you want to start?", options: ["ASAP", "This month", "Next month", "Just exploring"] },
  { key: "client", q: "Who are you?", options: ["Individual", "Startup", "Agency", "Company"] },
] as const;

/** What still has to be filled in before sending, or nothing when the form is ready. */
const problem = (s: State): string | null =>
  s.name.trim().length < 2 ? "Please enter your name." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim()) ? "Please enter a valid email address." : null;

export function HireForm() {
  const [s, d] = useReducer(reduce, init);
  const last = s.step === STEPS.length;
  const [tried, setTried] = useState(false); // Send has been pressed: from now on, say what is missing
  const missing = problem(s);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (missing) { setTried(true); return; }
    const body = encodeURIComponent(`Work: ${s.work}\nBudget: ${s.budget}\nStart: ${s.start}\nClient: ${s.client}\nName: ${s.name}\nEmail: ${s.email}\n\n${s.note}`);
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("New project enquiry")}&body=${body}`;
    playSound("send");
    d({ type: "sent" });
  };

  return (
    <div className="w-full max-w-xl">
      <div className="mb-6 flex gap-1.5">{Array.from({ length: STEPS.length + 1 }).map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= s.step ? "bg-[var(--fg)]" : "bg-[var(--line)]"}`} />)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={s.sent ? "done" : s.step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }}>
          {s.sent ? (
            <>
              <p className="text-2xl font-bold">Thanks! Your email app should open with the details.</p>
              <p className="mt-3 text-sm text-[var(--muted)]">Press send there to finish. If nothing opened, write to <span className="select-all break-all text-[var(--fg)]">{SITE.email}</span>.</p>
            </>
          ) : !last ? (
            <>
              <h3 className="mb-5 text-2xl font-bold">{STEPS[s.step].q}</h3>
              <div className="grid grid-cols-2 gap-3" data-sound="step">
                {STEPS[s.step].options.map((o) => (
                  <button key={o} className="btn justify-center hover:bg-[var(--fg)] hover:text-[var(--bg)]" onClick={() => { d({ type: "set", key: STEPS[s.step].key, value: o }); d({ type: "go", step: s.step + 1 }); }}>{o}</button>
                ))}
              </div>
              {s.step > 0 && <button className="mt-5 text-sm text-[var(--muted)]" onClick={() => d({ type: "go", step: s.step - 1 })}>← Back</button>}
            </>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-3">
              <h3 className="mb-2 text-2xl font-bold">Where can I reach you?</h3>
              <input aria-label="Name" placeholder="Your name" value={s.name} onChange={(e) => d({ type: "set", key: "name", value: e.target.value })} className="w-full rounded-xl border border-[var(--line)] bg-transparent px-4 py-3" />
              <input aria-label="Email" type="email" placeholder="Email" value={s.email} onChange={(e) => d({ type: "set", key: "email", value: e.target.value })} className="w-full rounded-xl border border-[var(--line)] bg-transparent px-4 py-3" />
              <textarea aria-label="Note" placeholder="Anything else?" rows={3} value={s.note} onChange={(e) => d({ type: "set", key: "note", value: e.target.value })} className="w-full rounded-xl border border-[var(--line)] bg-transparent px-4 py-3" />
              {tried && missing && <p role="alert" className="text-sm text-[#ff9db0]">{missing}</p>}
              <div className="flex items-center gap-4">
                <button type="submit" data-sound="own" className="btn btn-solid cursor-pointer">
                  Send
                  <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)]">→</span>
                </button>
                <button type="button" className="cursor-pointer text-sm text-[var(--muted)]" onClick={() => d({ type: "go", step: s.step - 1 })}>← Back</button>
              </div>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
      {!s.sent && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
          <p className="text-sm text-[var(--muted)]">Prefer to write yourself?</p>
          <EmailLink className="btn"><span aria-hidden>✉</span> Email me</EmailLink>
        </div>
      )}
    </div>
  );
}
