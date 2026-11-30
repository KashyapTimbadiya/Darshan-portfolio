"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { SITE } from "@/lib/data";
// Imported (not referenced by path) so its URL contains a fingerprint of the file: replacing the photo
// changes the URL, and no cached copy of the old one can be served.
import profilePhoto from "@/public/profile_photo.png";
import { HireButton } from "./HireButton";
import { SplitFlapRole } from "./SplitFlapRole";
import { PortraitDots } from "./PortraitDots";

const ease = [0.2, 0.8, 0.2, 1] as const;

export function Hero() {
  return (
    // the strip behind the panel is the next section's colour, so it shows through the rounded bottom corners
    <div className="bg-[var(--wall)]">
    <div className="hero-panel relative z-10">
        <section id="home" className="relative mx-auto flex min-h-screen max-w-[1226px] flex-col px-5 pt-28">
          <div className="grid flex-1 items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div className="pt-[clamp(0.5rem,8vh,5rem)]">
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="eyebrow">Full-time at Connecta Branding · Freelancer</motion.span>
              <h1 className="mt-6 text-[clamp(2.6rem,6vw,4.55rem)] font-semibold leading-[1] tracking-[-0.025em]">
                <motion.span className="block" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }}>Hi, I&apos;m {SITE.name}.</motion.span>
                <motion.span className="block text-[var(--muted)]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.12, ease }}>I am a</motion.span>
              </h1>
              <motion.div className="mt-2" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease }}>
                <SplitFlapRole />
              </motion.div>
              <motion.div className="mt-12 flex gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                <HireButton className="btn btn-solid">Hire me <span aria-hidden className="grid h-[33px] w-[33px] place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)]">→</span></HireButton>
                <Link href="/work" className="btn">See my work</Link>
              </motion.div>
            </div>
            <motion.div className="relative mx-auto h-[min(78vh,720px)] w-full max-w-[540px] self-end lg:justify-self-center" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.25, ease }}>
              <PortraitDots src={profilePhoto.src} alt={`Portrait of ${SITE.name}`} />
            </motion.div>
          </div>
          <div className="relative flex justify-between py-5 text-[12px] uppercase tracking-[0.06em] text-[color-mix(in_srgb,var(--fg)_70%,transparent)]">
            <span aria-hidden className="absolute inset-x-[calc(-1*clamp(0px,(100vw-1186px)/2,86px))] top-0 h-px bg-[var(--line)]" />
            <span>Available for freelance work</span>
            <span className="hidden sm:inline">Remote-first, worldwide</span>
            <span>Scroll to explore ↓</span>
          </div>
        </section>
    </div>
    </div>
  );
}
