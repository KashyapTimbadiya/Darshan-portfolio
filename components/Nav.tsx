"use client";

import { SoundButton } from "./sound/SoundButton";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useIntroRevealed } from "@/lib/intro-store";
import { SITE } from "@/lib/data";
import { FilmButton } from "./film/FilmButton";
import { LiveClock } from "./LiveClock";
import { DesktopLinks } from "./nav/DesktopLinks";
import { MenuButton } from "./nav/MenuButton";
import { MobileMenu } from "./nav/MobileMenu";
import { useMobileMenu } from "./nav/use-mobile-menu";

const SCROLLED_AT = 40; // px scrolled before the bar gets its frosted background

export function Nav() {
  const pathname = usePathname();
  const revealed = useIntroRevealed();
  const [scrolled, setScrolled] = useState(false);
  const { isOpen, toggle, close, closeAndRefocus, buttonRef } = useMobileMenu();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > SCROLLED_AT);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // solid while the menu is open, frosted once scrolled, clear at the top of the page
  const surface = isOpen
    ? "border-transparent bg-[var(--bg)]"
    : scrolled
      ? "border-[var(--line)] bg-[var(--nav)] shadow-[0_8px_30px_rgba(0,0,0,.06)] backdrop-blur-[14px]"
      : "border-transparent";

  return (
    <motion.header
      layoutRoot // keeps the sliding underline from jumping vertically when the page scroll changes
      initial={{ y: -24, opacity: 0 }}
      animate={revealed ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      {/* the background sits on this inner bar: a blur on the header itself would trap the menu inside it */}
      <div className={`border-b transition-[background-color,border-color,box-shadow] duration-300 ${surface}`}>
        <div className="mx-auto flex h-[72px] max-w-[1226px] items-center justify-between gap-4 px-5 lg:h-[82px]">
          <Link href="/home" onClick={close} className="group flex items-center gap-2 text-[19px] font-bold tracking-tight">
            {SITE.name}
            <i aria-hidden className="h-[7px] w-[7px] rounded-full bg-current transition-transform duration-300 group-hover:scale-150" />
          </Link>
          <DesktopLinks pathname={pathname} />
          {/* right margins keep clear of the pull-cord that hangs near the screen edge */}
          <div className="mr-9 flex items-center gap-3 lg:mr-[30px]">
            <LiveClock className="hidden sm:flex lg:hidden xl:flex" />
            <SoundButton />
            <FilmButton onBeforeOpen={isOpen ? closeAndRefocus : undefined} />
            <MenuButton ref={buttonRef} isOpen={isOpen} onClick={toggle} />
          </div>
        </div>
      </div>
      {/* absolute child of the header, so "100%" in the menu's height is the bar */}
      <MobileMenu isOpen={isOpen} pathname={pathname} onChoose={closeAndRefocus} />
    </motion.header>
  );
}
