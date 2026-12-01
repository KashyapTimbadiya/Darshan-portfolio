import { ImageResponse } from "next/og";
import { ROLES, SITE } from "@/lib/data";

export const alt = `${SITE.fullName} — ${ROLES.join(", ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 96px", background: "radial-gradient(circle at 50% 0%, #2a1a55, #0b0817 65%)", color: "#ebeaf2" }}>
        <div style={{ display: "flex", alignItems: "flex-end", fontSize: 96, letterSpacing: -2 }}>
          {SITE.fullName}
          <div style={{ width: 24, height: 24, borderRadius: 12, marginLeft: 14, marginBottom: 24, background: "#a995ff" }} />
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 38, color: "#a995ff" }}>{ROLES.join("  ·  ")}</div>
        <div style={{ display: "flex", marginTop: 18, fontSize: 30, color: "#9b95b3" }}>{SITE.location}</div>
      </div>
    ),
    size,
  );
}
