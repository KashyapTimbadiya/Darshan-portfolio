import { useEffect, useState } from "react";

/** Reveals `text` one character at a time, starting after `startMs`. */
export function useTyped(text: string, startMs: number, perCharMs: number): string {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setShown((n) => {
          if (n >= text.length) { window.clearInterval(interval); return n; }
          return n + 1;
        });
      }, perCharMs);
    }, startMs);
    return () => { window.clearTimeout(start); window.clearInterval(interval); };
  }, [text, startMs, perCharMs]);

  return text.slice(0, shown);
}
