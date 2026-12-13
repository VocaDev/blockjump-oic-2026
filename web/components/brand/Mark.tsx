// The Diplomark mark ("marked diploma"): a diploma sheet with a folded corner and a check seal on its lower corner, on a navy tile.
// It means a diploma that has been sealed and approved, the way a school stamps one.
// Two drawings: the full one (text lines, fine fold) from 33 px up, and a pixel-snapped one for 32 px and below
// (components/brand/favicon-art.tsx: 16-unit grid, no text lines, solid seal), because at 16 px the lines and the fold turn to mush.
// app/pwa-icon/[kind]/route.tsx draws the same art for the PWA icons and the 16 and 32 px favicons (ImageResponse takes plain SVG only).
import { faviconArt } from "./favicon-art";

export function DiplomarkMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  if (size <= 32) return faviconArt(size, className);
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" aria-hidden focusable="false">
      <rect width="40" height="40" rx="10" fill="#1b2a6b" />
      <g transform="translate(0.25 0.75)">
        <path d="M8 6h13l7 7v18H8z" fill="#eef2ff" stroke="#eef2ff" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M21 6v7h7" fill="#8fb2ff" stroke="#8fb2ff" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12.5 17h7M12.5 22h3" fill="none" stroke="#1b2a6b" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="26" cy="27" r="7.5" fill="#5ce1ff" stroke="#1b2a6b" strokeWidth="2.4" />
        <path d="M22.4 27.2l2.6 2.7 4.8-5.4" fill="none" stroke="#070b1f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
