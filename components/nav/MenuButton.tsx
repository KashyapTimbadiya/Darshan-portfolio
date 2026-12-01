interface MenuButtonProps {
  readonly isOpen: boolean;
  readonly onClick: () => void;
  readonly ref: React.Ref<HTMLButtonElement>;
}

const BAR = "absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-300 ease-out";

/** Two lines that turn into a cross. */
export function MenuButton({ isOpen, onClick, ref }: MenuButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      data-sound="none"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
      aria-label="Menu" // aria-expanded already says whether it is open
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] transition-transform active:scale-95 lg:hidden"
    >
      <span aria-hidden className="relative block h-[8px] w-[18px]">
        <span className={`${BAR} top-0 ${isOpen ? "translate-y-[3.25px] rotate-45" : ""}`} />
        <span className={`${BAR} bottom-0 ${isOpen ? "-translate-y-[3.25px] -rotate-45" : ""}`} />
      </span>
    </button>
  );
}
