import { memo, type CSSProperties } from "react";

// one entry per key: "label" or "label:width", where 1 is an ordinary key
const ROWS: readonly (readonly string[])[] = [
  ["esc:1.5", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "⏻"],
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "delete:1.6"],
  ["tab:1.6", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["caps lock:1.9", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return:1.9"],
  ["shift:2.45", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift:2.45"],
  ["fn", "ctrl", "alt", "⌘:1.3", " :5.5", "⌘:1.3", "alt", "◀", "▲▼", "▶"],
];

interface Key { readonly label: string; readonly width: number; readonly across: number } // across: 0 (left) to 1 (right)

const LAYOUT: readonly (readonly Key[])[] = ROWS.map((row) => {
  const keys = row.map((entry) => {
    const split = entry.lastIndexOf(":");
    return split > 0 ? { label: entry.slice(0, split), width: Number(entry.slice(split + 1)) } : { label: entry, width: 1 };
  });
  const total = keys.reduce((sum, key) => sum + key.width, 0);
  let before = 0;
  return keys.map((key) => { const across = (before + key.width / 2) / total; before += key.width; return { ...key, across }; });
});

/** The keys. Each time a new site arrives, its colour runs across the backlight once. */
export const LaptopKeyboard = memo(function LaptopKeyboard({ accent, wave }: { accent: string; wave: string }) {
  return (
    <div className="wd-well absolute flex flex-col gap-[0.55cqw] rounded-[1cqw] p-[0.65cqw]" style={{ "--key-light": accent } as CSSProperties}>
      {LAYOUT.map((row, r) => (
        <div key={r} className="flex min-h-0 gap-[0.55cqw]" style={{ flex: r === 0 ? 0.62 : 1 }}>
          {row.map((key, k) => (
            <span key={k} className="wd-key relative grid min-w-0 place-items-center overflow-hidden" style={{ flex: `${key.width} 1 0` }}>
              <span key={wave} className="wd-keylight absolute inset-0" style={{ animationDelay: `${Math.round(key.across * 620 + r * 40)}ms` }} />
              {/* drawn tall, because the deck is seen at a shallow angle that flattens everything on it */}
              <span className={`relative scale-y-[1.6] whitespace-nowrap font-bold leading-none text-white ${key.label.length > 2 ? "text-[1.45cqw]" : "text-[2.15cqw]"}`}>{key.label}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
});
