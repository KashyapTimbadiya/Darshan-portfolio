import { useCallback, useMemo, useState } from "react";
import { lengthOf, type Reel } from "@/lib/video-work";

/**
 * The sequence on the timeline: which reels, in what order, which one is on the monitor, and how long each lasts.
 * `order` holds indexes into `reels`; `at` is a place in `order`. `cut` counts every change of shot, for transitions.
 */
export function useSequence(reels: readonly Reel[]) {
  const [order, setOrder] = useState<number[]>(() => reels.map((_, i) => i));
  const [at, setAt] = useState(0);
  const [cut, setCut] = useState(0);
  const [learned, setLearned] = useState<Readonly<Record<number, number>>>({});

  const lengths = useMemo(() => order.map((i) => lengthOf(reels[i], learned[i])), [order, reels, learned]);
  const starts = useMemo(() => lengths.reduce<number[]>((list, _, i) => [...list, i === 0 ? 0 : list[i - 1] + lengths[i - 1]], []), [lengths]);
  const total = lengths.reduce((sum, s) => sum + s, 0);

  const goTo = useCallback((place: number) => {
    if (place === at || place < 0 || place >= order.length) return;
    setAt(place);
    setCut((c) => c + 1);
  }, [at, order.length]);

  const step = useCallback((by: number) => {
    const count = order.length;
    if (count > 1) goTo((((at + by) % count) + count) % count);
  }, [at, order.length, goTo]);

  /** A new running order. The reel on the monitor stays on it. */
  const reorder = useCallback((next: number[]) => {
    const playing = order[at];
    setOrder(next);
    setAt(Math.max(0, next.indexOf(playing)));
  }, [order, at]);

  /** The video said how long it really is. */
  const learn = useCallback((reel: number, seconds: number) => {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    setLearned((now) => (Math.abs((now[reel] ?? -1) - seconds) < 0.05 ? now : { ...now, [reel]: seconds }));
  }, []);

  /** The place in the order that sequence time `t` falls in, and how far into that clip it is. */
  const locate = useCallback((t: number) => {
    const clamped = Math.min(Math.max(0, t), Math.max(0, total - 0.001));
    let place = starts.findIndex((s, i) => clamped >= s && clamped < s + lengths[i]);
    if (place < 0) place = Math.max(0, order.length - 1);
    return { place, offset: clamped - (starts[place] ?? 0) };
  }, [starts, lengths, total, order.length]);

  return { order, at, cut, lengths, starts, total, current: order[at] ?? 0, goTo, step, reorder, learn, locate };
}
