"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { WorkCategory } from "@/lib/graphic-work";
import { Artwork } from "../Artwork";

const SWATCHES = [["#1a1818", "Ink"], ["#a44d22", "Clay"], ["#f2d9c4", "Sand"], ["#71866a", "Sage"]] as const;
// how the tiles share the 6 x 6 board for each number of real images, so there are never holes
// (the arrangement for four matches the sample board)
const LAYOUTS = [
  ["col-span-6 row-span-6"],
  ["col-span-3 row-span-6", "col-span-3 row-span-6"],
  ["col-span-4 row-span-6", "col-span-2 row-span-3", "col-span-2 row-span-3"],
  ["col-span-4 row-span-4", "col-span-2 row-span-3", "col-span-2 row-span-3", "col-span-4 row-span-2"],
] as const;
const TILE = "relative overflow-hidden rounded-lg shadow-[0_14px_30px_rgba(0,0,0,.18)]";

/** A brand sheet that tilts gently toward the pointer: mark, type, colours and applications side by side. */
export function BrandBoard({ category }: { category: WorkCategory }) {
  const px = useMotionValue(0), py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 18 });
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const real = category.items.slice(0, 4);

  return (
    <div className="absolute inset-0 grid place-items-center p-5 sm:p-8" style={{ perspective: 1400 }} onPointerMove={move} onPointerLeave={() => { px.set(0); py.set(0); }}>
      <motion.div className="grid h-full w-full grid-cols-6 grid-rows-6 gap-2.5 sm:gap-3.5" style={{ rotateX, rotateY }}>
        {real.length > 0 ? (
          real.map((image, i) => (
            <div key={i} className={`${TILE} ${LAYOUTS[real.length - 1][i]}`}><Artwork image={image} index={i} label={category.short} /></div>
          ))
        ) : (
          <>
            <div className={`${TILE} @container col-span-4 row-span-4 flex items-center justify-center gap-[5cqw] bg-[var(--gd-paper)] text-[var(--gd-ink)]`}>
              <span className="font-extrabold leading-none tracking-[-0.04em]" style={{ fontSize: "34cqw" }}>Aa</span>
              <span className="leading-tight" style={{ fontSize: "max(10px, 4.6cqw)" }}>
                <span className="gd-mono mb-2 block opacity-50" style={{ fontSize: "max(7px, 2.2cqw)" }}>Typeface · sample</span>
                <b className="block font-extrabold">Black</b><b className="block font-bold">Bold</b><span className="block font-medium">Medium</span><span className="block font-light">Light</span>
              </span>
            </div>
            <div className={`${TILE} col-span-2 row-span-3`}><Artwork index={0} label="logo mark" /></div>
            <div className={`${TILE} col-span-2 row-span-3`}><Artwork index={1} label="brand application" /></div>
            <div className={`${TILE} col-span-4 row-span-2 grid grid-cols-4`}>
              {SWATCHES.map(([hex, name]) => (
                <span key={hex} className="flex flex-col justify-end p-2.5" style={{ background: hex, color: name === "Sand" ? "#1a1818" : "#f4f1ec" }}>
                  <b className="text-xs sm:text-sm">{name}</b><span className="gd-mono opacity-70 max-sm:!hidden" style={{ fontSize: 10 }}>{hex}</span>
                </span>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
