import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// the same mark as icon.svg, on a full square because iOS rounds the corners itself
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 32 32">
        <rect width="32" height="32" fill="#0b0817" />
        <path fill="#ebeaf2" fillRule="evenodd" d="M6 7h6.5c5.5 0 9 3.5 9 9s-3.5 9-9 9H6z M10.5 11v10h2c2.8 0 4.5-2 4.5-5s-1.7-5-4.5-5z" />
        <circle cx="25.5" cy="22.5" r="2.5" fill="#a995ff" />
      </svg>
    ),
    size,
  );
}
