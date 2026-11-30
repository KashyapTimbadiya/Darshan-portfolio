import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { NAV_LINKS } from "@/lib/data";
import { HireButton } from "../HireButton";
import { LiveClock } from "../LiveClock";
import { isCurrent } from "./is-current";

interface MobileMenuProps {
  readonly isOpen: boolean;
  readonly pathname: string;
  /** Called when a link or button in the menu is chosen. */
  readonly onChoose: () => void;
}

const EASE = [0.2, 0.8, 0.2, 1] as const;
const PANEL: Variants = {
  hidden: { opacity: 0, y: -8 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE, staggerChildren: 0.04, delayChildren: 0.05 } },
  gone: { opacity: 0, transition: { duration: 0.18 } },
};
const ITEM: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};

/** The full-height sheet under the header on phones and tablets. */
export function MobileMenu({ isOpen, pathname, onChoose }: MobileMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.nav
          id="mobile-menu"
          aria-label="Main"
          data-lenis-prevent
          variants={PANEL}
          initial="hidden"
          animate="shown"
          exit="gone"
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-100%)] flex-col overflow-y-auto overscroll-contain border-t border-[var(--line)] bg-[var(--bg)] px-5 pb-8 pt-2 lg:hidden"
        >
          <ul className="mx-auto w-full max-w-xl">
            {NAV_LINKS.map((l) => {
              const current = isCurrent(l.href, pathname);
              return (
                <motion.li key={l.href} variants={ITEM} className="border-b border-[var(--line)]">
                  <Link
                    href={l.href}
                    onClick={onChoose} // also covers tapping the page you are already on
                    aria-current={current ? "page" : undefined}
                    className={`flex items-center justify-between py-4 text-[22px] font-medium tracking-tight active:opacity-60 ${current ? "text-[var(--fg)]" : "text-[color-mix(in_srgb,var(--fg)_62%,transparent)]"}`}
                  >
                    {l.label}
                    <span aria-hidden className={current ? "h-2 w-2 rounded-full bg-current" : "text-base text-[var(--muted)]"}>{current ? "" : "→"}</span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
          <MenuFooter onChoose={onChoose} />
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

function MenuFooter({ onChoose }: { onChoose: () => void }) {
  return (
    <motion.div variants={ITEM} className="mx-auto mt-auto flex w-full max-w-xl flex-col items-center gap-4 pt-8">
      {/* the menu closes first, so its scroll lock is released before the popup takes its own */}
      <div className="w-full" onClickCapture={onChoose}>
        <HireButton className="btn btn-solid w-full justify-center !p-4 !text-sm">Start a project</HireButton>
      </div>
      <LiveClock className="flex sm:hidden" />
    </motion.div>
  );
}
