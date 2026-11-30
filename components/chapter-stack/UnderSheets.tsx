import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties } from "react";
import { LAYER_EDGE, LAYER_SHADES, MAX_PEEK, PEEK_ROTATE, PEEK_X, PEEK_Y, SHEET_RADIUS } from "./constants";

/** The blank sheets peeking out beneath the active one. Fewer remain as you near the last chapter. */
export function UnderSheets({ remaining, reduced }: { remaining: number; reduced: boolean }) {
  const shown = Math.min(MAX_PEEK, remaining);
  const layers = Array.from({ length: shown }, (_, n) => n + 1).reverse(); // deepest first, so it paints underneath
  return (
    <div aria-hidden className="absolute inset-0">
      <AnimatePresence initial={false}>
        {layers.map((k) => (
          // the outer wrapper handles the hover "fan out" with plain CSS; the inner one handles the resting offsets
          <motion.div
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.2 : 0.35 }}
            className="absolute inset-0 transition-transform duration-300 ease-out group-hover:[translate:var(--fan-x)_var(--fan-y)] motion-reduce:group-hover:[translate:0_0]"
            style={{ zIndex: -k, "--fan-x": `${k * 0.8}px`, "--fan-y": `${k * 1.6}px` } as CSSProperties}
          >
            <motion.div
              className="absolute inset-0 border-b"
              style={{
                borderRadius: SHEET_RADIUS,
                background: LAYER_SHADES[k - 1],
                borderColor: LAYER_EDGE,
                // a soft contact shadow on every layer; the deepest one also casts onto the desk
                boxShadow: k === shown ? "0 1px 2px rgba(60,50,30,.12), 0 14px 22px rgba(0,0,0,.13)" : "0 1px 2px rgba(60,50,30,.10)",
              }}
              initial={{ y: 0, x: 0, rotate: 0 }}
              animate={{ y: k * PEEK_Y, x: k * PEEK_X, rotate: reduced ? 0 : PEEK_ROTATE[k - 1] }}
              transition={{ duration: reduced ? 0.2 : 0.35, ease: "easeOut" }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
