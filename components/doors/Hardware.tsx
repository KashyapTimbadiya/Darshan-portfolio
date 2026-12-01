import { motion } from "motion/react";
import { u } from "./units";

const BRASS = "linear-gradient(115deg,#ecdc98 0%,#c6a951 28%,#eadb99 52%,#a68737 82%,#cdb56a 100%)";

/** The engraved brass nameplate, one word per line, held by two screws. */
export function NamePlate({ text }: { text: string }) {
  return (
    <span className="absolute flex flex-col items-center justify-center rounded-[2px] text-center font-bold uppercase leading-[1.2] tracking-[0.08em] text-[#2b2311] shadow-[0_2px_4px_rgba(0,0,0,.45),inset_0_1px_0_rgba(255,255,255,.45)]" style={{ left: u(35), width: u(153), top: u(154), height: u(46), background: BRASS, fontSize: `max(7.5px, ${u(14.5)})` }}>
      {text.split(" ").map((word) => <span key={word}>{word}</span>)}
      {[{ left: u(5) }, { right: u(5) }].map((side, n) => (
        <i key={n} aria-hidden className="absolute top-1/2 -translate-y-1/2 rounded-full shadow-[0_0_1px_rgba(0,0,0,.6)]" style={{ ...side, width: u(4), height: u(4), background: "radial-gradient(circle at 35% 30%,#fff6c9,#97782d)" }} />
      ))}
    </span>
  );
}

// Negative turns the left-hand (free) end downward.
const PRESSED_ANGLE = -34;
const PRESS = { duration: 0.22, ease: [0.4, 0, 0.2, 1] } as const;
// let go only once the door is back in its frame; a slight overshoot reads as the spring latching
const RELEASE = { duration: 0.32, delay: 0.42, ease: [0.34, 1.45, 0.64, 1] } as const;

/** Brass lever handle on its round rose, with the keyhole plate below. `pressed` while the door is unlatched. */
export function Handle({ pressed, fromRest }: { pressed: boolean; fromRest?: boolean }) {
  return (
    <span aria-hidden>
      <span className="absolute rounded-full" style={{ left: u(180), top: u(336), width: u(24), height: u(24), background: "radial-gradient(circle at 35% 30%,#f4e3a0,#b4933b 55%,#6d561d)", boxShadow: `${u(2)} ${u(4)} ${u(7)} rgba(0,0,0,.45)` }} />
      {/* the lever turns about the centre of its rose, so its free end travels down and back up */}
      <motion.span
        data-lever
        className="absolute rounded-full"
        style={{ left: u(134), top: u(342), width: u(61), height: u(12), originX: `${(58 / 61) * 100}%`, originY: "50%", background: "linear-gradient(#fbeeb4 0%,#d4b657 40%,#8c6f24 100%)", boxShadow: `0 ${u(6)} ${u(8)} rgba(0,0,0,.42)` }}
        initial={fromRest ? { rotate: 0 } : false}
        animate={{ rotate: pressed ? PRESSED_ANGLE : 0 }}
        transition={pressed ? PRESS : RELEASE}
      />
      <span className="absolute rounded-full" style={{ left: u(185), top: u(378), width: u(14), height: u(27), background: "linear-gradient(110deg,#f0df9b,#b4943c 55%,#80661f)", boxShadow: `${u(1)} ${u(3)} ${u(4)} rgba(0,0,0,.4)` }} />
      <span className="absolute rounded-full bg-[#1c1606]" style={{ left: u(189), top: u(385), width: u(6), height: u(6) }} />
      <span className="absolute bg-[#1c1606]" style={{ left: u(191), top: u(389), width: u(2), height: u(8) }} />
    </span>
  );
}
