import { motion, useTransform, type MotionValue } from "motion/react";
import { Piece } from "./Piece";
import type { OpenSlot, Slot } from "./types";

export const SIDE = 4; // cards visible on each side of the middle one

/** How many cards card `i` is from the middle (fractional while moving), going the shorter way round. */
export function wallOffset(i: number, position: number, count: number): number {
  const raw = (((i - position) % count) + count) % count;
  return raw > count / 2 ? raw - count : raw;
}

interface WallCardProps {
  readonly i: number;
  readonly count: number;
  readonly position: MotionValue<number>;
  readonly slot: Slot;
  readonly reachable: boolean; // the one copy of this design offered to keyboards and screen readers
  readonly onOpen: OpenSlot;
}

/** One card of the curved wall. Its place comes straight from the wall's position, without re-rendering. */
export function WallCard({ i, count, position, slot, reachable, onOpen }: WallCardProps) {
  const transform = useTransform(position, (p) => {
    const o = wallOffset(i, p, count);
    return `translateX(calc(-50% + ${o * 106}%)) translateZ(${Math.abs(o) * 34}px) rotateY(${o * -8}deg)`;
  });
  const visibility = useTransform(position, (p) => (Math.abs(wallOffset(i, p, count)) > SIDE + 0.5 ? "hidden" : "visible"));

  return (
    <motion.div className="absolute left-1/2 top-0 h-full" style={{ aspectRatio: "4 / 5", transform, visibility }}>
      <Piece first slot={slot} onOpen={onOpen} className="gd-reflect h-full" hidden={!reachable} sizes="(min-width: 1024px) 720px, 90vw" />
    </motion.div>
  );
}
