"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface FooterLinkProps {
  href: string;
  children: React.ReactNode;
}

/** A footer directory link: shifts slightly and brightens on hover; the page you're on stays bright. No underline. */
export function FooterLink({ href, children }: FooterLinkProps) {
  const path = usePathname();
  const here = path === href || (href === "/home" && path === "/"); // "/" is the home page too
  return (
    <Link
      href={href}
      aria-current={here ? "page" : undefined}
      className={`group inline-block transition-[color,transform] duration-300 ease-out hover:translate-x-1 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#efece8] ${here ? "text-white" : "text-[#d6d1cb]"}`}
    >
      {children}
    </Link>
  );
}
