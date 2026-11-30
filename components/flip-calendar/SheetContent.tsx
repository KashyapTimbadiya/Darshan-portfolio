import { ROLES } from "@/lib/data";
import { SHEET_H } from "./constants";

/** What is printed on a sheet: the role, big, and a small counter. Fixed height so every sheet is identical. */
export function SheetContent({ index }: { index: number }) {
  const total = String(ROLES.length).padStart(2, "0");
  return (
    <div className="relative flex w-full items-center px-5 text-[#101010] sm:px-[26px]" style={{ height: SHEET_H }}>
      <span className="whitespace-nowrap text-[min(4.1rem,10.6cqw)] font-bold leading-none tracking-[-0.03em]">{ROLES[index]}</span>
      <span className="mono absolute bottom-2.5 right-4 text-[10px] tracking-[0.1em] text-[#b0aca4] sm:right-5">
        {String(index + 1).padStart(2, "0")} / {total}
      </span>
    </div>
  );
}
