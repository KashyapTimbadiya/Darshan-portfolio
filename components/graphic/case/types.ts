import type { WorkImage } from "@/lib/graphic-work";

/** One design on the page, with its place in the list it is shown in. */
export interface Slot { readonly image: WorkImage; readonly index: number }

export type OpenSlot = (slot: Slot) => void;

export const toSlots = (images: readonly WorkImage[]): readonly Slot[] => images.map((image, index) => ({ image, index }));

/** Repeats the slots until there are at least `count`, for the moving rows and the wall. */
export function fillTo(slots: readonly Slot[], count: number): readonly Slot[] {
  const times = Math.max(1, Math.ceil(count / slots.length));
  return Array.from({ length: times }, () => slots).flat();
}
