import { useCallback, useRef, type MouseEvent, type PointerEvent, type RefObject } from "react";

const SLOP = 6; // px a pointer may wander between press and release and still be clicking

/**
 * Mouse and finger on the ring's cards. Chrome often cannot tell which card of a 3D ring is under the pointer
 * (the flat box around the ring takes the click instead), so this works it out from where each card is drawn.
 * Where cards overlap, the one nearest the front wins.
 */
export function useCardPointer(
  cards: RefObject<(HTMLElement | null)[]>,
  /** How far card `i` is from the front, in places; null if it is too far round to be touched. */
  reach: (i: number) => number | null,
  onChoose: (i: number) => void,
) {
  const pressedAt = useRef<{ x: number; y: number } | null>(null);
  const cardAt = useCallback((x: number, y: number): number | null => {
    let found: { i: number; distance: number } | null = null;
    for (const [i, card] of cards.current.entries()) {
      const distance = card ? reach(i) : null;
      if (!card || distance === null || (found && distance >= found.distance)) continue;
      const box = card.getBoundingClientRect();
      if (x >= box.left && x <= box.right && y >= box.top && y <= box.bottom) found = { i, distance };
    }
    return found?.i ?? null;
  }, [cards, reach]);

  return {
    notePress: (e: PointerEvent) => { pressedAt.current = { x: e.clientX, y: e.clientY }; },
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) return; // the keyboard: the card's own button does it
      const from = pressedAt.current;
      // pressed in one place and let go in another: not a click on what is under the pointer now
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLOP) return;
      const i = cardAt(e.clientX, e.clientY);
      if (i !== null) onChoose(i);
    },
    /** Shows the pointing hand over a card, and leaves the grabbing hand to the space around them. */
    showCursor: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      e.currentTarget.style.cursor = e.buttons === 0 && cardAt(e.clientX, e.clientY) !== null ? "pointer" : "";
    },
  };
}
