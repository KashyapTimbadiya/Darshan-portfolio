"use client";

import { WindowFrame, type WindowTone } from "./WindowFrame";
import { ROLE_TEXT, type SceneProps } from "./types";
import { useTyped } from "./useTyped";

const TONE: WindowTone = { bar: "#2a2a31", barText: "#b9b9c6", body: "#1c1c21", border: "#34343d" };
const NUM = "font-mono normal-case tracking-[0.04em] select-none pr-3 text-right text-[11px] leading-none text-[#5d5d6b]";
const TAG = "font-mono normal-case tracking-[0.04em] text-[12px] leading-none";

/** Code editor: the role is typed inside an <h1>, with a blinking caret. */
export function WebScene({ text, count, still }: SceneProps) {
  const typed = useTyped(text, still ? 0 : 450, 55);
  const shown = still ? text : typed;
  return (
    <WindowFrame tone={TONE} tab="index.html" count={count}>
      <div className="grid h-full grid-cols-[34px_1fr] content-center gap-y-2.5 px-3">
        <span className={NUM}>1</span>
        <span className={TAG}>
          <span className="text-[#569cd6]">&lt;h1</span> <span className="text-[#9cdcfe]">class</span>
          <span className="text-[#d4d4d4]">=</span><span className="text-[#ce9178]">&quot;role&quot;</span>
          <span className="text-[#569cd6]">&gt;</span>
        </span>
        <span className={NUM}>2</span>
        <span className={`whitespace-nowrap pl-3 text-[#f4f4f6] sm:pl-5 ${ROLE_TEXT}`}>
          {shown}
          <span aria-hidden className="ml-0.5 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] bg-[#7aa2ff]" style={still ? undefined : { animation: "caret-blink 1s steps(1) infinite" }} />
        </span>
        <span className={NUM}>3</span>
        <span className={TAG}><span className="text-[#569cd6]">&lt;/h1&gt;</span></span>
      </div>
    </WindowFrame>
  );
}
