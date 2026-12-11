// PWA icons, drawn once at build time (no binary files in the repo).
// any-192 / any-512: the seal mark on paper. maskable-512: full-bleed green with the mark inside the safe zone.
// apple-180: for the iOS home screen.
import { ImageResponse } from "next/og";

export const dynamic = "force-static";
const KINDS = { "any-192": 192, "any-512": 512, "maskable-512": 512, "apple-180": 180 } as const;
type Kind = keyof typeof KINDS;
export function generateStaticParams() { return Object.keys(KINDS).map((kind) => ({ kind })); }

const GREEN = "#1e5c45";
const BRASS = "#c08a2e";

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const kind = (await params).kind as Kind;
  const size = KINDS[kind];
  if (!size) return new Response("Not found", { status: 404 });
  const full = kind !== "any-192" && kind !== "any-512";
  const mark = Math.round(size * (full ? 0.56 : 0.78));
  const shield = Math.round(mark * 0.5);
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: full ? GREEN : "transparent" }}>
        <div style={{ width: mark, height: mark, borderRadius: mark, display: "flex", alignItems: "center", justifyContent: "center", background: full ? "#f8faf8" : GREEN, border: `${Math.max(3, Math.round(mark * 0.045))}px solid ${BRASS}` }}>
          <svg width={shield} height={shield} viewBox="0 0 24 24" fill="none" stroke={full ? GREEN : "#ffffff"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
