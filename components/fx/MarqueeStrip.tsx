const WORDS = ["Web Developer", "Graphic Designer", "Video Editor", "Next gen creative", "Human taste, AI speed"] as const;

function Run({ outline }: { outline: boolean }) {
  return (
    <span className="flex shrink-0 items-center">
      {WORDS.map((word) => (
        <span key={word} className="flex items-center">
          <span className={outline ? "strip-outline" : undefined}>{word}</span>
          <i className="mx-6 inline-block h-[.28em] w-[.28em] bg-current sm:mx-9" />
        </span>
      ))}
    </span>
  );
}

/** One endless band of words. It holds two copies and slides by exactly one, so the loop has no seam. */
function Band({ reverse, className }: { reverse?: boolean; className: string }) {
  return (
    <div className={`strip-band ${className}`}>
      <div className="strip-track" style={reverse ? { animationDirection: "reverse" } : undefined}>
        <Run outline={!!reverse} />
        <Run outline={!!reverse} />
      </div>
    </div>
  );
}

/** Two tilted, crossing bands of what I do, running in opposite directions. Decoration: the page says the same in words. */
export function MarqueeStrip() {
  return (
    <div aria-hidden className="strip">
      <Band className="strip-solid" />
      <Band reverse className="strip-ghost" />
    </div>
  );
}
