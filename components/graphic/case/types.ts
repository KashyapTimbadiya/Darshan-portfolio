import type { WorkImage } from "@/lib/graphic-work";

/** One design on the case study: a real image, or an empty slot drawn as a sample. */
export interface Slot { readonly image?: WorkImage; readonly index: number }

export type OpenSlot = (slot: Slot) => void;

/** The line shown for a design: its caption (or description) if real, otherwise that it is a sample. */
export const slotCaption = (slot: Slot): string => (slot.image ? slot.image.caption ?? slot.image.alt : `Sample design ${slot.index + 1}`);

/** Repeats the slots until there are at least `count`, for the moving rows and the wheel. */
export function fillTo(slots: readonly Slot[], count: number): readonly Slot[] {
  const times = Math.max(1, Math.ceil(count / slots.length));
  return Array.from({ length: times }, () => slots).flat();
}
