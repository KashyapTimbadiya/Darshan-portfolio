/** The building blocks every sound is made from: a soft tone and a filtered breath of air. */
export interface Rig {
  readonly ctx: AudioContext;
  readonly out: AudioNode; // dry signal
  readonly room: AudioNode; // sends to the shared echo that makes everything sound like one place
  readonly noise: AudioBuffer;
}

/**
 * One five-note scale (A minor pentatonic) for the whole site, so any two sounds agree with each other.
 * `note(0)` is A3; each step up the number is the next note of the scale.
 */
const SCALE = [0, 3, 5, 7, 10] as const; // semitones above A
export const note = (step: number): number => {
  const octave = Math.floor(step / SCALE.length);
  const semitones = SCALE[((step % SCALE.length) + SCALE.length) % SCALE.length] + 12 * octave;
  return 220 * 2 ** (semitones / 12);
};

/** Rises quickly from silence, then fades away. Gain never jumps, so nothing clicks harshly. */
function envelope(ctx: AudioContext, at: number, level: number, attack: number, length: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + length);
  return gain;
}

function connect(rig: Rig, from: AudioNode, wet: number): void {
  from.connect(rig.out);
  if (wet <= 0) return;
  const send = rig.ctx.createGain();
  send.gain.value = wet;
  from.connect(send).connect(rig.room);
}

export interface ToneOptions {
  readonly at?: number; // seconds from now
  readonly level?: number;
  readonly attack?: number;
  readonly length?: number;
  readonly type?: OscillatorType;
  readonly to?: number; // glide to this pitch
  readonly wet?: number;
}

export function tone(rig: Rig, frequency: number, { at = 0, level = 0.2, attack = 0.006, length = 0.14, type = "sine", to, wet = 0.25 }: ToneOptions = {}): void {
  const start = rig.ctx.currentTime + at;
  const oscillator = rig.ctx.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, start + attack + length);
  const gain = envelope(rig.ctx, start, level, attack, length);
  oscillator.connect(gain);
  connect(rig, gain, wet);
  oscillator.start(start);
  oscillator.stop(start + attack + length + 0.05);
}

/** A glassy bell: the note with a quiet, shorter shimmer above it. */
export function bell(rig: Rig, frequency: number, options: ToneOptions = {}): void {
  const level = options.level ?? 0.16;
  const length = options.length ?? 0.35;
  tone(rig, frequency, { wet: 0.4, ...options, level, length });
  tone(rig, frequency * 2.76, { ...options, wet: 0.5, level: level * 0.18, length: length * 0.45 });
}

export interface AirOptions {
  readonly at?: number;
  readonly level?: number;
  readonly attack?: number;
  readonly length?: number;
  readonly from: number; // filter pitch at the start
  readonly to?: number; // ...and at the end
  readonly q?: number;
  readonly filter?: BiquadFilterType;
  readonly wet?: number;
}

export function air(rig: Rig, { at = 0, level = 0.12, attack = 0.02, length = 0.25, from, to, q = 1.2, filter = "bandpass", wet = 0.2 }: AirOptions): void {
  const start = rig.ctx.currentTime + at;
  const source = rig.ctx.createBufferSource();
  source.buffer = rig.noise;
  source.loop = true;
  const band = rig.ctx.createBiquadFilter();
  band.type = filter;
  band.Q.value = q;
  band.frequency.setValueAtTime(from, start);
  if (to) band.frequency.exponentialRampToValueAtTime(to, start + attack + length);
  const gain = envelope(rig.ctx, start, level, attack, length);
  source.connect(band).connect(gain);
  connect(rig, gain, wet);
  source.start(start);
  source.stop(start + attack + length + 0.05);
}

// recordings, each fetched and decoded once
const recordings = new Map<string, Promise<AudioBuffer>>();

/** Fetches a recording ahead of time, so its first play is not late. */
export function loadRecording(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  let found = recordings.get(url);
  if (!found) {
    found = fetch(url).then((reply) => {
      if (!reply.ok) throw new Error(`no sound at ${url}`);
      return reply.arrayBuffer();
    }).then((bytes) => ctx.decodeAudioData(bytes));
    recordings.set(url, found);
    found.catch(() => recordings.delete(url)); // a failed fetch is tried again next time
  }
  return found;
}

/** Plays a recorded sound. If it cannot be had, the site simply stays silent. */
export function recording(rig: Rig, url: string, { at = 0, level = 1, wet = 0 }: { at?: number; level?: number; wet?: number } = {}): void {
  void loadRecording(rig.ctx, url).then((buffer) => {
    const source = rig.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = rig.ctx.createGain();
    gain.gain.value = level;
    source.connect(gain);
    connect(rig, gain, wet);
    source.start(rig.ctx.currentTime + at);
  }).catch(() => {});
}
