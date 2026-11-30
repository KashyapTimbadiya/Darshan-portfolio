import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { LAYERS, type LayerId } from "@/lib/web-work";

const GAP = 92; // px between the layers
const LIFT = 26; // how far the busy layer rises
const THICK = 14;
// where the little packets of data run, as [left %, top %, seconds, delay, going up]
const LANES = [[22, 74, 2.4, 0, false], [76, 30, 2.9, -1.1, true], [74, 76, 2.2, -0.5, false], [30, 24, 3.2, -2, true]] as const;

/** The exploded view. The buttons beside it do the same as clicking a layer, so this is decoration to a screen reader. */
export function StackScene({ active, sending, onPick }: { active: LayerId; sending: boolean; onPick: (id: LayerId) => void }) {
  const level = (id: LayerId) => (LAYERS.length - 1 - LAYERS.findIndex((l) => l.id === id)) * GAP;
  return (
    <div aria-hidden className="relative mx-auto h-[380px] w-full max-w-[620px] [--s:min(240px,52vw)] [perspective:1600px] sm:h-[470px] sm:[--s:300px]">
      <motion.div className="absolute left-1/2 top-[64%] h-[var(--s)] w-[var(--s)] [transform-style:preserve-3d]" style={{ x: "-50%", y: "-50%" }} initial={{ rotateX: 20, rotateZ: 0 }} whileInView={{ rotateX: 58, rotateZ: -44 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}>
        {LAYERS.map((layer) => {
          const on = layer.id === active;
          return (
            <motion.button key={layer.id} type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(layer.id)} className="absolute inset-0 cursor-pointer [transform-style:preserve-3d]" style={{ "--layer": layer.color } as CSSProperties} initial={{ z: 0 }} whileInView={{ z: level(layer.id) + (on ? LIFT : 0) }} viewport={{ once: true }} animate={{ z: level(layer.id) + (on ? LIFT : 0) }} whileHover={{ z: level(layer.id) + LIFT }} transition={{ type: "spring", stiffness: 140, damping: 15 }}>
              <span className="wd-slab absolute inset-0 rounded-2xl transition-shadow duration-300" style={{ boxShadow: on ? `0 0 46px -4px ${layer.color}` : "none" }} />
              {/* two edges give each slab its thickness */}
              <span className="wd-slab-side absolute left-0 top-full w-full rounded-b-sm" style={{ height: THICK, transformOrigin: "50% 0", transform: "rotateX(-90deg)" }} />
              <span className="wd-slab-side absolute right-full top-0 h-full rounded-l-sm brightness-75" style={{ width: THICK, transformOrigin: "100% 50%", transform: "rotateY(-90deg)" }} />
              <span className="absolute inset-x-4 bottom-4 flex items-end justify-between text-left" style={{ transform: "translateZ(1px)" }}>
                <span className="text-xl font-extrabold uppercase tracking-tight sm:text-2xl">{layer.name}</span>
                <span className="relative h-3 w-3 rounded-full" style={{ background: layer.color }}>{on && <span className="wd-ping absolute inset-0 rounded-full" style={{ background: layer.color }} />}</span>
              </span>
              <span className="absolute inset-x-4 top-4 grid grid-cols-4 gap-1.5" style={{ transform: "translateZ(1px)" }}>
                {Array.from({ length: 8 }, (_, i) => <span key={i} className="h-5 rounded-md" style={{ background: layer.color, opacity: on ? 0.28 + ((i * 3) % 5) * 0.13 : 0.16, transition: `opacity .4s ${i * 0.05}s` }} />)}
              </span>
            </motion.button>
          );
        })}
        {LANES.map(([left, top, time, delay, up], i) => (
          <span key={i} className="wd-packet pointer-events-none absolute h-3 w-3 rounded-[3px] bg-[var(--wd-accent)] opacity-0 shadow-[0_0_14px_var(--wd-accent)]" style={{ left: `${left}%`, top: `${top}%`, "--from": `${up ? 0 : GAP * 2}px`, "--to": `${up ? GAP * 2 : 0}px`, "--time": `${time}s`, animationDelay: `${delay}s` } as CSSProperties} />
        ))}
        {/* the visitor's own request, large, going where the story says */}
        {sending && <motion.span className="pointer-events-none absolute left-1/2 top-1/2 -ml-3.5 -mt-3.5 h-7 w-7 rounded-md bg-[#ffd479] shadow-[0_0_30px_8px_rgba(255,212,121,.75)]" initial={{ z: GAP * 2 + 80, scale: 0 }} animate={{ z: level(active) + LIFT + 8, scale: 1, rotate: level(active) * 2 }} transition={{ type: "spring", stiffness: 120, damping: 14 }} />}
      </motion.div>
    </div>
  );
}
