"use client";

import { MotionConfig } from "motion/react";
import { DoorTransitionProvider } from "./door-transition/DoorTransitionProvider";
import { HireModalProvider } from "./HireModal";
import { ThemeProvider } from "./ThemeProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <HireModalProvider>
          <DoorTransitionProvider>{children}</DoorTransitionProvider>
        </HireModalProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
