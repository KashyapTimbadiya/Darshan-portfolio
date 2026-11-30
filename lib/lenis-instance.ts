import type Lenis from "lenis";

// The page's smooth scroller (Lenis), if it is running. Lets other components scroll with the same easing
// instead of fighting it with the browser's own smooth scroll.
let instance: Lenis | null = null;

export const setLenis = (lenis: Lenis | null): void => { instance = lenis; };
export const getLenis = (): Lenis | null => instance;
