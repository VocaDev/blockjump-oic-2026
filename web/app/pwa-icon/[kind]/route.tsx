// PWA icons, drawn once at build time (no binary files in the repo).
// The Diplomark mark (marked diploma: a sheet with a check seal), full version, on midnight navy. maskable-512 keeps the mark inside the safe zone.
// The same paths as components/brand/Mark.tsx (ImageResponse takes plain SVG only).
import { ImageResponse } from "next/og";
import { faviconArt } from "@/components/brand/favicon-art";

export const dynamic = "force-static";
// fav-16 and fav-32 are the browser-tab icons: the small, pixel-snapped art, one file per size so nothing is downscaled.
const KINDS = { "fav-16": 16, "fav-32": 32, "any-192": 192, "any-512": 512, "maskable-512": 512, "apple-180": 180 } as const;
type Kind = keyof typeof KINDS;
export function generateStaticParams() { return Object.keys(KINDS).map((kind) => ({ kind })); }

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const kind = (await params).kind as Kind;
  const size = KINDS[kind];
  if (!size) return new Response("Not found", { status: 404 });
  if (kind === "fav-16" || kind === "fav-32") return new ImageResponse(faviconArt(size), { width: size, height: size });
  const full = kind !== "any-192" && kind !== "any-512";
  const mark = Math.round(size * (full ? 0.58 : 1));
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: full ? "#070b1f" : "transparent" }}>
        <svg width={mark} height={mark} viewBox="0 0 40 40">
          <rect width="40" height="40" rx="10" fill="#1b2a6b" />
          <g transform="translate(0.25 0.75)">
            <path d="M8 6h13l7 7v18H8z" fill="#eef2ff" stroke="#eef2ff" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M21 6v7h7" fill="#8fb2ff" stroke="#8fb2ff" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M12.5 17h7M12.5 22h3" fill="none" stroke="#1b2a6b" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="26" cy="27" r="7.5" fill="#5ce1ff" stroke="#1b2a6b" strokeWidth="2.4" />
            <path d="M22.4 27.2l2.6 2.7 4.8-5.4" fill="none" stroke="#070b1f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
