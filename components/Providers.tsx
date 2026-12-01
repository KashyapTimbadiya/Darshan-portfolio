"use client";

import { SoundLayer } from "./sound/SoundLayer";
import { MotionConfig } from "motion/react";
import { DoorTransitionProvider } from "./door-transition/DoorTransitionProvider";
import { FilmProvider } from "./film/FilmProvider";
import { HireModalProvider } from "./HireModal";
import { ThemeProvider } from "./ThemeProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SoundLayer />
      <ThemeProvider>
        <HireModalProvider>
          <DoorTransitionProvider>
            <FilmProvider>{children}</FilmProvider>
          </DoorTransitionProvider>
        </HireModalProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
