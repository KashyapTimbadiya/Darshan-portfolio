import { useSyncExternalStore } from "react";
import { loadRecording, type Rig } from "./synth";
import { PAGE_TURN, VOICES, type SoundName } from "./voices";

/**
 * The one place sound is made. A sound plays only if all of this is true: the visitor has not switched sound
 * off, they have clicked or pressed a key at least once (browsers require it), nothing has asked for quiet,
 * no video is playing aloud, the tab is visible, and the same sound has not only just played.
 */
const STORAGE_KEY = "ui-sound";
const MASTER_LEVEL = 0.85;
const BURST_WINDOW_MS = 400;
const BURST_LIMIT = 8; // however many things happen at once, no more than this many sounds per window

let rig: Rig | null = null;
let enabled: boolean | null = null; // null until read from the browser
const listeners = new Set<() => void>();
const quiet = new Set<string>();
const lastPlayed = new Map<SoundName, number>();
let recent: number[] = [];
let scrollQuietUntil = 0;
let visitorScrolledAt = -Infinity;
let pageMovedAt = -Infinity;
const SCROLL_MEMORY_MS = 1500; // covers the glide that carries on after a flick or a wheel turn

function readEnabled(): boolean {
  if (enabled === null) {
    try { enabled = window.localStorage.getItem(STORAGE_KEY) !== "off"; }
    catch { enabled = true; } // storage can be blocked; sound simply starts on
  }
  return enabled;
}

export function setSoundEnabled(next: boolean): void {
  enabled = next;
  try { window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off"); } catch { /* the choice lasts for this visit only */ }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export const useSoundEnabled = (): boolean => useSyncExternalStore(subscribe, readEnabled, () => true);

/** A short decaying hiss, used as the echo of a small room: it is what ties the sounds together. */
function roomImpulse(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * 1.1);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  return buffer;
}

function build(): Rig {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = MASTER_LEVEL;
  const limiter = ctx.createDynamicsCompressor(); // overlapping sounds are held to a comfortable level
  master.connect(limiter).connect(ctx.destination);
  const room = ctx.createConvolver();
  room.buffer = roomImpulse(ctx);
  const roomLevel = ctx.createGain();
  roomLevel.gain.value = 0.35;
  room.connect(roomLevel).connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  void loadRecording(ctx, PAGE_TURN).catch(() => {});
  return { ctx, out: master, room, noise };
}

/** Restarts audio that is not running: new, paused, or interrupted (an iPhone call, say). */
function wake(ctx: AudioContext): void {
  if (ctx.state !== "running" && ctx.state !== "closed") void ctx.resume().catch(() => {});
}

/**
 * Whether a sound asked for now would be heard now. While audio is not running, its clock stands still and
 * sounds would pile up, then all go off together. The one exception is during a tap or click, when audio is
 * just starting and the sound plays as soon as it has.
 */
function ready(ctx: AudioContext): boolean {
  if (ctx.state === "running") return true;
  if (ctx.state === "closed") return false;
  wake(ctx);
  return navigator.userActivation?.isActive ?? false;
}

/** Call from a click or key press: browsers only let sound begin from one. */
export function unlockSound(): void {
  if (!readEnabled()) return;
  try {
    rig ??= build();
    wake(rig.ctx);
  } catch {
    rig = null; // no Web Audio here: the site simply stays silent
  }
}

/** Asks for silence, or ends that request. Sound returns once nothing is asking. */
export function setQuiet(reason: string, on: boolean): void {
  if (on) quiet.add(reason);
  else quiet.delete(reason);
}

/** Silences scroll-driven sounds while the page is being scrolled by the site itself. */
export function suppressScrollSounds(ms: number): void {
  scrollQuietUntil = Math.max(scrollQuietUntil, performance.now() + ms);
}

// Sounds for pointing at things. While the page scrolls, things slide under a mouse that is holding still;
// that is not pointing, so these stay quiet until the page has come to rest.
const POINTING: ReadonlySet<SoundName> = new Set(["hover", "tile", "letter", "latch", "creak", "doorShut"]);
const REST_MS = 220;
export function notePageMoved(): void {
  pageMovedAt = performance.now();
}

/** The visitor is moving through the page themselves: a wheel, a finger, a scroll key or a drag. */
export function noteVisitorScroll(): void {
  visitorScrolledAt = performance.now();
}
/** Called when something is clicked: whatever scrolls next is the site taking them there. */
export function forgetVisitorScroll(): void {
  visitorScrolledAt = -Infinity;
}
/** Whether a sound caused by scrolling is wanted: only for the visitor's own scrolling. */
export const scrollSoundsWanted = (): boolean => {
  const now = performance.now();
  return now >= scrollQuietUntil && now - visitorScrolledAt <= SCROLL_MEMORY_MS;
};

// (the intro's video does not count: the intro asks for quiet itself, and its fading sound must not mute the reveal)
const aVideoIsAudible = () => Array.from(document.querySelectorAll("video")).some((v) => !v.paused && !v.muted && v.volume > 0 && !v.closest("#intro"));

export function playSound(name: SoundName, { pitch = 0, delay = 0, pointing = POINTING.has(name) }: { pitch?: number; delay?: number; pointing?: boolean } = {}): void {
  if (pointing && performance.now() - pageMovedAt < REST_MS) return;
  if (!rig || !readEnabled() || quiet.size > 0 || document.hidden || !ready(rig.ctx)) return;
  const now = performance.now();
  const entry = VOICES[name];
  if (now - (lastPlayed.get(name) ?? -Infinity) < entry.gap) return;
  recent = recent.filter((t) => now - t < BURST_WINDOW_MS);
  if (recent.length >= BURST_LIMIT || aVideoIsAudible()) return;
  lastPlayed.set(name, now);
  recent = [...recent, now];
  entry.play(rig, pitch, delay);
}
