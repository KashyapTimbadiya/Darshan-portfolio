"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const RADIUS = 205; // px, size of the colour spotlight
const LINGER_MS = 2000; // how long the colour stays after the pointer stops
const FOLLOW = 0.18; // 0..1, how quickly the spotlight catches up with the pointer

/** Black-and-white portrait; hovering reveals its true colours in a soft circle that follows the pointer. */
export function PortraitReveal({ src, alt }: { src: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const color = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const hideTimer = useRef<number | undefined>(undefined);
  const [on, setOn] = useState(false);

  const tick = useCallback(function step() {
    const p = pos.current, t = target.current;
    p.x += (t.x - p.x) * FOLLOW;
    p.y += (t.y - p.y) * FOLLOW;
    const el = color.current;
    if (el) {
      const m = `radial-gradient(circle ${RADIUS}px at ${p.x}px ${p.y}px, #000 0%, rgba(0,0,0,.85) 35%, transparent 100%)`;
      el.style.maskImage = m;
      el.style.webkitMaskImage = m;
    }
    raf.current = Math.hypot(t.x - p.x, t.y - p.y) > 0.5 ? requestAnimationFrame(step) : 0;
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (!on) pos.current = { ...target.current }; // first touch: appear right under the pointer
    setOn(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOn(false), LINGER_MS);
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => { cancelAnimationFrame(raf.current); window.clearTimeout(hideTimer.current); }, []);

  return (
    <div
      ref={box}
      onPointerMove={onMove}
      className="absolute inset-0 cursor-pointer overflow-hidden rounded-t-[2rem]"
    >
      <Image src={src} alt={alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 540px, 90vw" className="object-cover object-top grayscale" />
      <div
        ref={color}
        aria-hidden
        className="absolute inset-0 transition-opacity duration-700 ease-out"
        style={{ opacity: on ? 1 : 0, maskImage: "radial-gradient(circle 0px at 0 0, #000, transparent)" }}
      >
        <Image src={src} alt="" fill loading="eager" sizes="(min-width: 1024px) 540px, 90vw" className="object-cover object-top" />
      </div>
    </div>
  );
}
