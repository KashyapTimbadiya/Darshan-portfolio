import { HoverLetters } from "@/components/fx/HoverLetters";
import type { Metadata } from "next";
import { PAGE_META } from "@/lib/seo";

export const metadata: Metadata = PAGE_META.privacy;

const CREDITS = [["three.js", "MIT", "3D ability card"], ["Motion", "MIT", "Animations"], ["Lenis", "MIT", "Smooth scrolling"], ["Onest", "SIL OFL 1.1", "Site font"]];

export default function Page() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 pb-24 pt-36">
      <h1 className="text-5xl font-bold tracking-tight"><HoverLetters text="Privacy & credits" /></h1>
      <h2 className="mt-10 text-xl font-bold">What this site stores</h2>
      <p className="mt-2 text-[var(--muted)]">Your browser keeps two small settings: whether you chose light or dark mode, and whether site sounds are on. No cookies, no tracking.</p>
      <h2 className="mt-10 text-xl font-bold">When you contact me</h2>
      <p className="mt-2 text-[var(--muted)]">The hire form opens your email app with the details prefilled. Nothing is sent until you press send.</p>
      <h2 className="mt-10 text-xl font-bold">Credits &amp; licences</h2>
      <table className="mt-3 w-full text-left text-sm"><tbody>{CREDITS.map(([a, b, c]) => <tr key={a} className="border-t border-[var(--line)]"><td className="py-2 font-medium">{a}</td><td>{b}</td><td className="text-[var(--muted)]">{c}</td></tr>)}</tbody></table>
    </main>
  );
}
