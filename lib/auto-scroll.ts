// Pages such as /my-story normally scroll themselves to their section. While a door journey is bringing the
// visitor there, it does the scrolling itself, so the page's own scroll is put on hold.
let held = false;
export const holdAutoScroll = (value: boolean): void => { held = value; };
export const isAutoScrollHeld = (): boolean => held;
