import { Artwork } from "../Artwork";
import type { OpenSlot, Slot } from "./types";

interface PieceProps {
  readonly slot: Slot;
  readonly onOpen: OpenSlot;
  readonly className?: string;
  readonly style?: React.CSSProperties;
  readonly hidden?: boolean; // a repeat, shown only to keep a moving row full
  readonly sizes?: string;
  readonly onFocus?: () => void;
  readonly first?: boolean; // on screen as soon as the page opens
}

/** A design card, 4:5 unless `style` says otherwise. Choosing it shows the whole design large. */
export function Piece({ slot, onOpen, className = "", style, hidden, sizes = "320px", onFocus, first }: PieceProps) {
  return (
    <button type="button" data-sound="no-hover" onFocus={onFocus} onClick={() => onOpen(slot)} tabIndex={hidden ? -1 : 0} aria-hidden={hidden || undefined} aria-label={`View ${slot.image.alt}`} className={`relative block cursor-pointer overflow-hidden rounded-2xl border border-[var(--line)] shadow-[0_24px_44px_rgba(0,0,0,.24)] ${className}`} style={{ aspectRatio: "4 / 5", ...style }}>
      <Artwork image={slot.image} sizes={sizes} first={first} />
    </button>
  );
}
