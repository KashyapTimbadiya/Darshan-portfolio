import { motion } from "motion/react";

// Where the filament sits inside the 26 x 40 bulb box: every layer of light is centred on it.
const SOURCE = { x: 13, y: 25 } as const;

/**
 * Soft light is built from several radial layers with many gentle stops, so each one dies away smoothly into
 * the dark wall with no visible edge: [diameter px, gradient stops].
 */
const GLOWS = [
  // the faint wash the bulb throws on the wall around it
  [520, "rgba(169,149,255,.15) 0%, rgba(156,134,255,.095) 18%, rgba(139,112,250,.05) 34%, rgba(124,96,240,.022) 50%, rgba(110,84,228,.007) 62%, transparent 71%"],
  // the warm halo close to it
  [190, "rgba(181,162,255,.42) 0%, rgba(160,138,255,.24) 22%, rgba(139,112,250,.11) 40%, rgba(124,96,240,.035) 56%, transparent 71%"],
  // the bloom hugging the glass
  [74, "rgba(234,228,255,.85) 0%, rgba(196,181,255,.55) 30%, rgba(160,138,255,.2) 52%, transparent 71%"],
] as const;

const GLASS = "M9.4 10.5 C9.4 14.5 1.2 17.5 1.2 25.6 C1.2 32.6 6.5 38 13 38 C19.5 38 24.8 32.6 24.8 25.6 C24.8 17.5 16.6 14.5 16.6 10.5 Z";
const COIL = "M9.6 24.6 q.85 -2.4 1.7 0 t1.7 0 t1.7 0 t1.7 0";

/** An incandescent bulb that is switched on. It flickers once as it lights, as a real filament does. */
export function LitBulb({ on }: { on: boolean }) {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute inset-0 block"
      initial={false}
      animate={on ? { opacity: [0, 0.9, 0.35, 1] } : { opacity: 0 }}
      transition={on ? { duration: 0.55, times: [0, 0.25, 0.45, 1], ease: "easeOut" } : { duration: 0.35 }}
    >
      {GLOWS.map(([size, stops]) => (
        <span key={size} className="absolute rounded-full" style={{ left: SOURCE.x - size / 2, top: SOURCE.y - size / 2, width: size, height: size, background: `radial-gradient(closest-side, ${stops})` }} />
      ))}

      <svg viewBox="0 0 26 40" width="26" height="40" className="absolute left-0 top-0 overflow-visible">
        <defs>
          {/* white-hot around the filament, amber toward the rim, where the thin glass lets the dark through */}
          <radialGradient id="bulb-glass" gradientUnits="userSpaceOnUse" cx="13" cy="25" r="14.5">
            <stop offset="0" stopColor="#fdfcff" />
            <stop offset=".3" stopColor="#e9e3ff" />
            <stop offset=".62" stopColor="#c4b5ff" stopOpacity=".96" />
            <stop offset=".86" stopColor="#9a7dff" stopOpacity=".84" />
            <stop offset="1" stopColor="#6b4ee0" stopOpacity=".62" />
          </radialGradient>
          {/* brass screw cap: dim at the top, catching the light where it meets the glass */}
          <linearGradient id="bulb-cap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f2a45" />
            <stop offset=".6" stopColor="#625996" />
            <stop offset="1" stopColor="#c9bcff" />
          </linearGradient>
          <filter id="bulb-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.1" /></filter>
          <filter id="bulb-hot" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" /></filter>
        </defs>

        {/* a blurred copy behind the glass softens its outline into the glow */}
        <path d={GLASS} fill="#a995ff" opacity=".75" filter="url(#bulb-hot)" />
        <path d={GLASS} fill="url(#bulb-glass)" />

        <rect x="8.2" y="0" width="9.6" height="10.8" rx="1.6" fill="url(#bulb-cap)" />
        {[2.6, 5.2, 7.8].map((y) => <path key={y} d={`M8.2 ${y} L17.8 ${y + 1}`} stroke="#1c1830" strokeWidth=".9" strokeLinecap="round" opacity=".75" />)}

        {/* lead-in wires, then the filament: a wide soft glow under a thin white-hot coil */}
        <path d="M11.3 12 L11 19 L9.6 24.6 M14.7 12 L15 19 L16.4 24.6" fill="none" stroke="#7a5cf0" strokeWidth=".55" opacity=".75" />
        <ellipse cx="13" cy="24.8" rx="5.6" ry="3.6" fill="#f8f6ff" filter="url(#bulb-hot)" />
        <path d={COIL} fill="none" stroke="#e4dcff" strokeWidth="2.2" strokeLinecap="round" filter="url(#bulb-soft)" />
        <path d={COIL} fill="none" stroke="#ffffff" strokeWidth=".9" strokeLinecap="round" />

        {/* a faint reflection is what makes it read as glass */}
        <path d="M4.6 22.5 C5.4 19.8 7.2 18.2 8.8 17" fill="none" stroke="#f8f7ff" strokeWidth="1.1" strokeLinecap="round" opacity=".6" />
        <ellipse cx="18.6" cy="32.4" rx="1.7" ry="1" fill="#ece8ff" opacity=".4" transform="rotate(-38 18.6 32.4)" />
      </svg>
    </motion.span>
  );
}
