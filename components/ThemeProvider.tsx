"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
interface Ctx { theme: Theme; toggle: () => void }

const ThemeContext = createContext<Ctx>({ theme: "light", toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

// v2: the site now starts dark, so a choice saved for the old paper colours is not carried over
export const THEME_KEY = "theme-mode-v2";
export const themeInitScript = `try{var m=localStorage.getItem("${THEME_KEY}");document.documentElement.dataset.theme=m==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.classList.add("theme-fade");
    root.dataset.theme = next;
    window.setTimeout(() => root.classList.remove("theme-fade"), 600);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    setTheme(next);
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
