export interface SceneProps {
  text: string; // the role shown in this window
  count: string; // e.g. "01 / 03"
  still: boolean; // reduced motion: show the finished state with no animation
}

// One size for the role text in every scene: scales down on phones so nothing is clipped.
export const ROLE_TEXT = "text-[clamp(1.5rem,7vw,3.6rem)] font-bold leading-none tracking-[-0.03em]";
