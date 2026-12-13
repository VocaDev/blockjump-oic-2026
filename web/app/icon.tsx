// Browser-tab favicon: the small Diplomark (bolder, no text lines), drawn once at build time. See components/brand/Mark.tsx.
import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <svg width="32" height="32" viewBox="0 0 40 40">
        <rect width="40" height="40" rx="10" fill="#1b2a6b" />
        <path d="M7 5h14l8 8v19H7z" fill="#eef2ff" stroke="#eef2ff" strokeWidth="2" strokeLinejoin="round" />
        <path d="M21 5v8h8" fill="#8fb2ff" stroke="#8fb2ff" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="26.5" cy="27.5" r="9" fill="#5ce1ff" stroke="#1b2a6b" strokeWidth="3" />
        <path d="m22.3 27.6 3 3.1 5.5-6.2" fill="none" stroke="#070b1f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    { ...size },
  );
}
