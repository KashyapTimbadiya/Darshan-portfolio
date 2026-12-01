"use client";

import { playSound, setSoundEnabled, unlockSound, useSoundEnabled } from "@/lib/sound/engine";

/** Switches the site's sounds on and off. The choice is remembered. */
export function SoundButton() {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      data-sound="none"
      aria-label="Site sounds"
      aria-pressed={on}
      title={on ? "Sound on" : "Sound off"}
      onClick={() => {
        setSoundEnabled(!on);
        if (!on) { unlockSound(); playSound("step", { pitch: 2 }); } // a short note confirms it is on
      }}
      className="sound-button"
    >
      <span aria-hidden className={`intro-bars ${on ? "intro-bars-on" : ""}`}><i /><i /><i /><i /></span>
    </button>
  );
}
