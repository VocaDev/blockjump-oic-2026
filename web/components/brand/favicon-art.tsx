// The small Diplomark (32 px and below), drawn on a 16-unit grid with whole-pixel coordinates so it stays crisp at 16 and 32 px:
// a plain sheet with a 3 px folded corner, a solid cyan seal of 7 px with a pixel check, and a 1 px navy gap between them.
// Used by components/brand/Mark.tsx and by the favicon files in app/pwa-icon/[kind]/route.tsx (ImageResponse takes plain SVG only,
// so this is a function returning an element, not a component).
import type { ReactElement } from "react";

const NAVY = "#1b2a6b";
/** One pixel row: x from..to inclusive on row y. */
const row = (y: number, from: number, to: number) => `M${from} ${y}h${to - from + 1}v1h-${to - from + 1}z`;
const rows = (list: [number, number, number][]) => list.map(([y, a, b]) => row(y, a, b)).join("");

// sheet: columns 2..6 on rows 2..5 plus the flap row, columns 2..9 on rows 6..13; folded corner on rows 2..5 (3 px)
const SHEET = rows([[2, 2, 6], [3, 2, 6], [4, 2, 6], [5, 2, 6], [6, 2, 9], [7, 2, 9], [8, 2, 9], [9, 2, 9], [10, 2, 9], [11, 2, 9], [12, 2, 9], [13, 2, 9]]);
const FLAP = rows([[3, 7, 7], [4, 7, 8], [5, 7, 9]]);
// navy gap = the seal grown by 1 px; seal = disc of 7 px centred on pixel (11, 11)
const GAP = rows([[7, 9, 13], [8, 8, 14], [9, 7, 15], [10, 7, 15], [11, 7, 15], [12, 7, 15], [13, 7, 15], [14, 8, 14], [15, 9, 13]]);
const SEAL = rows([[8, 10, 12], [9, 9, 13], [10, 8, 14], [11, 8, 14], [12, 8, 14], [13, 9, 13], [14, 10, 12]]);
// check: a 1 px short arm and a 2 px long arm, on whole pixels, inside the seal
const CHECK = rows([[10, 13, 13], [11, 12, 13], [12, 9, 9], [12, 11, 12], [13, 10, 11]]);

// The art is 13 px wide and tall on a 16 px tile, so on the whole-pixel grid it sits 2 px from one edge and 1 px from the other (the best a
// 16 px icon can do). From 17 px up, half a grid unit is a whole device pixel at 32 px, so the art moves up and left by 0.5 unit and
// the padding is equal all round (1.5 units).
export function faviconArt(px: number, className = ""): ReactElement {
  const nudge = px === 16 ? 0 : -0.5;
  return (
    <svg className={className} width={px} height={px} viewBox="0 0 16 16" shapeRendering={px % 16 === 0 ? "crispEdges" : "auto"} aria-hidden focusable="false">
      <rect width="16" height="16" rx="4" fill={NAVY} />
      <g transform={nudge ? `translate(${nudge} ${nudge})` : undefined}>
        <path d={SHEET} fill="#ffffff" />
        <path d={FLAP} fill="#8fb2ff" />
        <path d={GAP} fill={NAVY} />
        <path d={SEAL} fill="#5ce1ff" />
        <path d={CHECK} fill="#070b1f" />
      </g>
    </svg>
  );
}
