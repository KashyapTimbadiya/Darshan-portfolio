import { motion } from "motion/react";

// Where the filament sits inside the 26 x 40 bulb box: every layer of light is centred on it.
const SOURCE = { x: 13, y: 25 } as const;

/**
 * Soft light is built from several radial layers with many gentle stops, so each one dies away smoothly into
 * the dark wall with no visible edge: [diameter px, gradient stops].
 */
const GLOWS = [
  // the faint wash the bulb throws on the wall around it
  [520, "rgba(255,176,92,.15) 0%, rgba(255,164,76,.095) 18%, rgba(255,150,60,.05) 34%, rgba(255,140,50,.022) 50%, rgba(255,130,40,.007) 62%, transparent 71%"],
  // the warm halo close to it
  [190, "rgba(255,190,105,.42) 0%, rgba(255,170,80,.24) 22%, rgba(255,150,60,.11) 40%, rgba(255,140,50,.035) 56%, transparent 71%"],
  // the bloom hugging the glass
  [74, "rgba(255,238,196,.85) 0%, rgba(255,206,122,.55) 30%, rgba(255,172,76,.2) 52%, transparent 71%"],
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
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset=".3" stopColor="#fff0bd" />
            <stop offset=".62" stopColor="#ffc965" stopOpacity=".96" />
            <stop offset=".86" stopColor="#ff9f34" stopOpacity=".84" />
            <stop offset="1" stopColor="#e87d18" stopOpacity=".62" />
          </radialGradient>
          {/* brass screw cap: dim at the top, catching the light where it meets the glass */}
          <linearGradient id="bulb-cap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a3a24" />
            <stop offset=".6" stopColor="#8a6a36" />
            <stop offset="1" stopColor="#f0bd62" />
          </linearGradient>
          <filter id="bulb-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.1" /></filter>
          <filter id="bulb-hot" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4" /></filter>
        </defs>

        {/* a blurred copy behind the glass softens its outline into the glow */}
        <path d={GLASS} fill="#ffb24a" opacity=".75" filter="url(#bulb-hot)" />
        <path d={GLASS} fill="url(#bulb-glass)" />

        <rect x="8.2" y="0" width="9.6" height="10.8" rx="1.6" fill="url(#bulb-cap)" />
        {[2.6, 5.2, 7.8].map((y) => <path key={y} d={`M8.2 ${y} L17.8 ${y + 1}`} stroke="#2c2112" strokeWidth=".9" strokeLinecap="round" opacity=".75" />)}

        {/* lead-in wires, then the filament: a wide soft glow under a thin white-hot coil */}
        <path d="M11.3 12 L11 19 L9.6 24.6 M14.7 12 L15 19 L16.4 24.6" fill="none" stroke="#c9771f" strokeWidth=".55" opacity=".75" />
        <ellipse cx="13" cy="24.8" rx="5.6" ry="3.6" fill="#fffbe8" filter="url(#bulb-hot)" />
        <path d={COIL} fill="none" stroke="#fff3c4" strokeWidth="2.2" strokeLinecap="round" filter="url(#bulb-soft)" />
        <path d={COIL} fill="none" stroke="#ffffff" strokeWidth=".9" strokeLinecap="round" />

        {/* a faint reflection is what makes it read as glass */}
        <path d="M4.6 22.5 C5.4 19.8 7.2 18.2 8.8 17" fill="none" stroke="#fffaf0" strokeWidth="1.1" strokeLinecap="round" opacity=".6" />
        <ellipse cx="18.6" cy="32.4" rx="1.7" ry="1" fill="#fff6dc" opacity=".4" transform="rotate(-38 18.6 32.4)" />
      </svg>
    </motion.span>
  );
}
