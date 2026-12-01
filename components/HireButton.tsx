"use client";

import { useHireModal } from "./HireModal";

interface HireButtonProps {
  className?: string;
  children: React.ReactNode;
}

/** A button that opens the hire-me popup. */
export function HireButton({ className, children }: HireButtonProps) {
  const { open } = useHireModal();
  return (
    <button type="button" data-sound="own" aria-haspopup="dialog" onClick={open} className={className}>
      {children}
    </button>
  );
}
