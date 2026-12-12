import { air, bell, note, tone, type Rig } from "./synth";

/**
 * Every sound on the site. `gap` is the shortest time between two plays of the same sound, in milliseconds:
 * it is what stops a fast mouse or a hard scroll turning into a rattle. `pitch` moves a sound along the scale.
 */
interface Voice {
  readonly gap: number;
  readonly play: (rig: Rig, pitch: number, at: number) => void;
}

const voice = (gap: number, play: Voice["play"]): Voice => ({ gap, play });

export const VOICES = {
  // Pointing and pressing share one voice with the headline letters: the same soft glass bell, only quieter
  // for the things that happen most. No sharp ticks.
  hover: voice(140, (r, _, at) => bell(r, note(9), { at, level: 0.05, length: 0.28 })),
  click: voice(60, (r, _, at) => bell(r, note(7), { at, level: 0.11, length: 0.26 })),
  step: voice(80, (r, p, at) => bell(r, note(10 + p), { at, level: 0.09, length: 0.26 })),
  // headline letters: each letter is its own note, climbing and falling along the word
  letter: voice(45, (r, p, at) => bell(r, note(7 + p), { at, level: 0.1, length: 0.32 })),

  // the doors: latch, hinge, thud, then the walk through
  // the handle turning: it clicks as it starts down, the spring squeezes, and the catch snaps free
  latch: voice(200, (r, _, at) => {
    air(r, { at, level: 0.13, attack: 0.001, length: 0.025, from: 2200, q: 7 });
    tone(r, 340, { at: at + 0.015, level: 0.045, attack: 0.03, length: 0.08, to: 470, type: "triangle" });
    air(r, { at: at + 0.12, level: 0.2, attack: 0.001, length: 0.035, from: 1500, q: 5 });
    tone(r, 190, { at: at + 0.12, level: 0.1, length: 0.07, to: 120 });
  }),
  // the door swinging open on its hinge
  creak: voice(300, (r, _, at) => { air(r, { at, level: 0.11, attack: 0.14, length: 0.5, from: 300, to: 820, q: 9 }); tone(r, note(-3), { at, level: 0.05, attack: 0.14, length: 0.45, to: note(-1), type: "triangle" }); }),
  doorShut: voice(300, (r, _, at) => { tone(r, 120, { at, level: 0.3, attack: 0.004, length: 0.22, to: 52 }); air(r, { at, level: 0.1, attack: 0.002, length: 0.08, from: 700, filter: "lowpass" }); }),
  whoosh: voice(300, (r, _, at) => air(r, { at, level: 0.11, attack: 0.55, length: 0.6, from: 220, to: 2600, q: 0.9, wet: 0.4 })),
  whooshBack: voice(300, (r, _, at) => air(r, { at, level: 0.1, attack: 0.18, length: 0.75, from: 2400, to: 200, q: 0.9, wet: 0.4 })),
  arrive: voice(500, (r, _, at) => [5, 7, 9, 12].forEach((s, i) => bell(r, note(s), { at: at + i * 0.07, level: 0.07, length: 0.8 }))),

  // the laptop
  lidOpen: voice(400, (r, _, at) => { air(r, { at, level: 0.06, attack: 0.25, length: 0.4, from: 500, to: 1900, q: 3 }); bell(r, note(9), { at: at + 0.62, level: 0.07, length: 0.45 }); bell(r, note(12), { at: at + 0.72, level: 0.05, length: 0.5 }); }),
  lidClack: voice(250, (r, _, at) => { air(r, { at, level: 0.16, attack: 0.001, length: 0.045, from: 1500, q: 2.5 }); tone(r, 180, { at, level: 0.14, length: 0.09, to: 90 }); }),

  // moving through things
  chapter: voice(220, (r, p, at) => { air(r, { at, level: 0.05, attack: 0.03, length: 0.16, from: 1800, to: 3600, q: 1.4 }); bell(r, note(7 + p), { at: at + 0.05, level: 0.065, length: 0.4 }); }),
  section: voice(350, (r, p, at) => bell(r, note(8 + p), { at, level: 0.075, length: 0.45 })),
  slide: voice(140, (r, p, at) => { air(r, { at, level: 0.06, attack: 0.02, length: 0.14, from: 900, to: 2200, q: 1.1 }); tone(r, note(7 + p), { at, level: 0.05, length: 0.1 }); }),
  tile: voice(180, (r, p, at) => bell(r, note(7 + p), { at, level: 0.085, length: 0.34 })), // a design, like a letter
  detent: voice(160, (r, _, at) => bell(r, note(8), { at, level: 0.045, length: 0.22 })), // the wheel being dragged round

  // things opening and closing
  open: voice(200, (r, _, at) => { tone(r, note(5), { at, level: 0.09, length: 0.16, to: note(10) }); bell(r, note(12), { at: at + 0.08, level: 0.05 }); }),
  close: voice(200, (r, _, at) => tone(r, note(10), { at, level: 0.09, length: 0.18, to: note(4) })),
  zoomIn: voice(300, (r, _, at) => tone(r, note(0), { at, level: 0.08, attack: 0.12, length: 0.3, to: note(7), type: "triangle" })),
  zoomOut: voice(300, (r, _, at) => tone(r, note(7), { at, level: 0.07, attack: 0.04, length: 0.28, to: note(0), type: "triangle" })),
  film: voice(500, (r, _, at) => { air(r, { at, level: 0.07, attack: 0.2, length: 0.35, from: 300, to: 2000 }); [0, 5, 10].forEach((s, i) => bell(r, note(s), { at: at + i * 0.09, level: 0.08, length: 0.7 })); }),
  reveal: voice(1000, (r, _, at) => { air(r, { at, level: 0.09, attack: 0.7, length: 0.6, from: 260, to: 3200, wet: 0.5 }); [5, 7, 10, 12].forEach((s, i) => bell(r, note(s), { at: at + 0.55 + i * 0.08, level: 0.065, length: 0.9 })); }),
  send: voice(500, (r, _, at) => [5, 7, 9, 10, 12].forEach((s, i) => bell(r, note(s), { at: at + i * 0.065, level: 0.08, length: 0.5 }))),

  // moving to another page: a short, light sweep
  page: voice(500, (r, _, at) => { air(r, { at, level: 0.07, attack: 0.12, length: 0.22, from: 500, to: 2400, wet: 0.35 }); bell(r, note(10), { at: at + 0.14, level: 0.05, length: 0.4 }); }),

  // a brochure page turning: one soft swish of paper, with no second hit after it
  pageTurn: voice(260, (r, _, at) => {
    air(r, { at, level: 0.15, attack: 0.07, length: 0.3, from: 1800, to: 5600, q: 0.7, wet: 0.15 });
    air(r, { at, level: 0.06, attack: 0.07, length: 0.3, from: 2200, to: 800, q: 0.6, filter: "lowpass", wet: 0.1 });
  }),
  // a page lifted and let fall back: the same swish, shorter and quieter
  pageBack: voice(260, (r, _, at) => air(r, { at, level: 0.08, attack: 0.05, length: 0.16, from: 1600, to: 3800, q: 0.8, wet: 0.12 })),

  // the pull-cord: a switch, higher for light than for dark
  switch: voice(250, (r, p, at) => { air(r, { at, level: 0.15, attack: 0.001, length: 0.02, from: 3000, q: 5 }); bell(r, note(5 + p), { at: at + 0.03, level: 0.1, length: 0.45 }); }),
} as const satisfies Record<string, Voice>;

export type SoundName = keyof typeof VOICES;
