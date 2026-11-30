import Link from "next/link";
import { SITE } from "@/lib/data";
import { BackToTop } from "./footer/BackToTop";
import { FooterLink } from "./footer/FooterLink";
import { HireButton } from "./HireButton";
import { ClockText } from "./LiveClock";
import { Reveal } from "./Reveal";

const WORK = [["Web Development", "/web-developer"], ["Graphic Design", "/graphic-designer"], ["Video Editor", "/video-editor"]] as const;
const NAVIGATE = [["Home", "/home"], ["My story", "/my-story"], ["Contact", "/contact"]] as const;

const LABEL = "mb-4 text-[11.5px] font-bold uppercase tracking-[0.09em] text-[#9a948f]";

export function CtaFooter() {
  return (
    <footer id="contact" className="rounded-t-[2rem] bg-[#1b1819] px-5 pb-7 pt-[clamp(4rem,6.4vw,7.25rem)] text-[#e9e5e0]">
      <div className="mx-auto max-w-[1186px]">
        <span className="inline-flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.05em] text-[#9a948f]">
          <i className="h-2 w-2 rounded-full bg-[#7ccf74]" />
          Available for freelance work
        </span>

        <Reveal>
          <h2 className="mt-4 text-[clamp(2.4rem,6.3vw,6.15rem)] font-semibold leading-[1] tracking-[-0.03em]">
            <span className="block">Need something built?</span>
            <span className="block text-[#6e6a67]">Let&apos;s make it happen.</span>
          </h2>
        </Reveal>

        <p className="mt-6 max-w-[31rem] text-base leading-relaxed text-[#a8a29d]">
          I&apos;m available for freelance work: websites, graphic design and video editing. Tell me what you need and I&apos;ll get back to you within a day.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <HireButton className="group inline-flex h-[54px] items-center gap-3.5 rounded-full bg-[#e9e5e0] pl-6 pr-2 text-[15px] font-semibold text-[#1b1819] transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-0">
            Hire me
            <span aria-hidden className="grid h-[38px] w-[38px] place-items-center rounded-full bg-[#1b1819] text-[#e9e5e0] transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </HireButton>
          <Link href="/work" className="inline-flex h-[54px] items-center rounded-full border border-white/20 px-6 text-[15px] font-semibold transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-white/55 active:translate-y-0">
            See my work
          </Link>
        </div>

        <div className="mt-[clamp(3.5rem,4.2vw,4.75rem)] grid gap-10 border-t border-white/10 pt-9 text-[15px] font-medium md:grid-cols-[593fr_308fr_285fr] md:gap-0">
          <nav aria-label="Work">
            <p className={LABEL}>Work</p>
            <ul className="grid gap-y-2 sm:grid-cols-3">{WORK.map(([label, href]) => <li key={href}><FooterLink href={href}>{label}</FooterLink></li>)}</ul>
          </nav>
          <nav aria-label="Navigate">
            <p className={LABEL}>Navigate</p>
            <ul className="space-y-2">{NAVIGATE.map(([label, href]) => <li key={href}><FooterLink href={href}>{label}</FooterLink></li>)}</ul>
          </nav>
          <div>
            <p className={LABEL}>Status</p>
            <ul className="space-y-2 font-normal text-[#cfcac5]">
              <li>Available for freelance work</li>
              <li>Remote-first, worldwide</li>
              <li>Local time <ClockText /></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start gap-3 text-[12.5px] leading-5 text-[#a8a29d] md:flex-row md:items-center md:justify-between md:gap-6">
          <span>© 2026 {SITE.fullName}. Designed and built by {SITE.name}.</span>
          <Link href="/privacy" className="underline decoration-white/35 underline-offset-[3px] transition-colors hover:text-[#e9e5e0] hover:decoration-white/70">Privacy &amp; credits</Link>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
