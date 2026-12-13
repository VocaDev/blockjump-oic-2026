// PWA icons, drawn once at build time (no binary files in the repo).
// The Diplomark mark (bridge arch with a verified keystone) on midnight navy. maskable-512 keeps the mark inside the safe zone.
import { ImageResponse } from "next/og";

export const dynamic = "force-static";
const KINDS = { "any-192": 192, "any-512": 512, "maskable-512": 512, "apple-180": 180 } as const;
type Kind = keyof typeof KINDS;
export function generateStaticParams() { return Object.keys(KINDS).map((kind) => ({ kind })); }

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const kind = (await params).kind as Kind;
  const size = KINDS[kind];
  if (!size) return new Response("Not found", { status: 404 });
  const full = kind !== "any-192" && kind !== "any-512";
  const mark = Math.round(size * (full ? 0.62 : 1));
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: full ? "#070b1f" : "transparent" }}>
        <div style={{ width: mark, height: mark, display: "flex", borderRadius: Math.round(mark * 0.27), background: "linear-gradient(135deg, #1b2a6b, #070b1f)" }}>
          <svg width={mark} height={mark} viewBox="0 0 40 40">
            <path d="M9 28.5c0-9 22-9 22 0" fill="none" stroke="#7fc8ff" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M7 28.5h26" stroke="rgba(255,255,255,.6)" strokeWidth="2" strokeLinecap="round" />
            <path d="M14.5 28.5v-5.3M25.5 28.5v-5.3" stroke="rgba(255,255,255,.45)" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="20" cy="21.7" r="3.6" fill="#5ce1ff" />
            <path d="m18.4 21.8 1.2 1.2 2.2-2.4" fill="none" stroke="#070b1f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
