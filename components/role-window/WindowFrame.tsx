import type { ReactNode } from "react";

export interface WindowTone {
  bar: string; // title bar background
  barText: string; // title bar text colour
  body: string; // content background
  border: string;
}

interface WindowFrameProps {
  tone: WindowTone;
  tab: string; // file / document name shown in the title bar
  count: string; // e.g. "01 / 03"
  children: ReactNode;
}

/** A small desktop-app window: traffic lights, a document tab and a content area. */
export function WindowFrame({ tone, tab, count, children }: WindowFrameProps) {
  return (
    <div
      className="overflow-hidden rounded-[14px] shadow-[0_26px_50px_rgba(0,0,0,.28),0_2px_6px_rgba(0,0,0,.2)]"
      style={{ background: tone.body, border: `1px solid ${tone.border}` }}
    >
      <div className="flex h-[30px] items-center gap-3 px-3.5" style={{ background: tone.bar, color: tone.barText, borderBottom: `1px solid ${tone.border}` }}>
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-[9px] w-[9px] rounded-full bg-[#ff5f57]" />
          <i className="h-[9px] w-[9px] rounded-full bg-[#febc2e]" />
          <i className="h-[9px] w-[9px] rounded-full bg-[#28c840]" />
        </span>
        <span className="font-mono normal-case tracking-[0.04em] text-[10px] tracking-[0.08em]">{tab}</span>
        <span className="font-mono normal-case tracking-[0.04em] ml-auto text-[10px] opacity-60">{count}</span>
      </div>
      <div className="relative h-[136px]">{children}</div>
    </div>
  );
}
