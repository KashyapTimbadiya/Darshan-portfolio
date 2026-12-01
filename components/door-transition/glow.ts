// The light inside a doorway: warm daylight on the light theme, lamplight falling away into the dark page on the dark one.
export const GLOW = {
  light: "radial-gradient(circle at 50% 55%, #fffdf6 0%, #fbf1da 45%, var(--bg) 100%)",
  dark: "radial-gradient(circle at 50% 55%, #6b4fd0 0%, #2a1a55 42%, var(--bg) 82%)",
} as const;
