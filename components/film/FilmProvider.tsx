"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { FilmDialog } from "./FilmDialog";

const FilmContext = createContext<{ open: () => void }>({ open: () => {} });

/** Opens the film player from anywhere on the site. */
export const useFilm = () => useContext(FilmContext);

/** Holds the film player. It only exists while open, so the film is not fetched until someone asks for it. */
export function FilmProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const api = useMemo(() => ({ open }), [open]);
  useLayoutEffect(() => () => setIsOpen(false), [pathname]); // Back or Forward closes it

  return (
    <FilmContext.Provider value={api}>
      {children}
      {isOpen && <FilmDialog onClose={close} />}
    </FilmContext.Provider>
  );
}
