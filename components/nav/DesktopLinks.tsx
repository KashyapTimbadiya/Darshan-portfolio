import Link from "next/link";
import { motion } from "motion/react";
import { NAV_LINKS } from "@/lib/data";
import { isCurrent } from "./is-current";

export function DesktopLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-5 text-[14.5px] lg:flex xl:gap-7 xl:text-[15px]">
      {NAV_LINKS.map((l) => {
        const current = isCurrent(l.href, pathname);
        // The underline marks the current page, but never on Home.
        const underlined = current && l.href !== "/home";
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={current ? "page" : undefined}
            data-underlined={underlined ? "" : undefined}
            className={`nav-link relative whitespace-nowrap py-1.5 transition-colors duration-300 hover:text-[var(--fg)] ${underlined ? "text-[var(--fg)]" : "text-[color-mix(in_srgb,var(--fg)_72%,transparent)]"}`}
          >
            {l.label}
            {underlined && <motion.span layoutId="nav-active" aria-hidden className="absolute inset-x-0 bottom-0 h-[1.5px] bg-current" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
          </Link>
        );
      })}
    </nav>
  );
}
