const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

export interface ClockParts {
  hour: string; // 2 chars, leading blank for single digits: " 4"
  minute: string; // "46"
  ampm: string; // "AM" | "PM"
  day: string; // " 5" or "22"
  month: string; // "NOV"
  year: string; // "2026"
  spoken: string; // for screen readers
  short: string; // "4:46pm"
}

const BLANK: ClockParts = { hour: "  ", minute: "  ", ampm: "  ", day: "  ", month: "   ", year: "    ", spoken: "", short: "--:--" };

/** Splits a minute count into the characters printed on the tiles. 0 (not mounted yet) gives all blanks. */
export function clockParts(minute: number): ClockParts {
  if (minute === 0) return BLANK;
  const d = new Date(minute * 60000);
  const h24 = d.getHours();
  const h12 = h24 % 12 || 12;
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ampm = h24 < 12 ? "AM" : "PM";
  const fullMonth = d.toLocaleString("en-GB", { month: "long" });
  return {
    hour: String(h12).padStart(2, " "),
    minute: mm,
    ampm,
    day: String(d.getDate()).padStart(2, " "),
    month: MONTHS[d.getMonth()],
    year: String(d.getFullYear()),
    spoken: `${h12}:${mm} ${ampm.toLowerCase()}, ${d.getDate()} ${fullMonth} ${d.getFullYear()}`,
    short: `${h12}:${mm}${ampm.toLowerCase()}`,
  };
}
