"use client";

import { useEffect } from "react";
import { isAutoScrollHeld } from "@/lib/auto-scroll";
import { onScreen } from "@/lib/on-screen";

export function ScrollToSection({ id }: { id: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!isAutoScrollHeld()) onScreen(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 250);
    return () => window.clearTimeout(t);
  }, [id]);
  return null;
}
