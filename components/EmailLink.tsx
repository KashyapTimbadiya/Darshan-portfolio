import { SITE } from "@/lib/data";

/** Opens the visitor's own email app, with a new message already addressed to SITE.email. */
export function EmailLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Hello from your portfolio")}`} className={className}>
      {children}
    </a>
  );
}
