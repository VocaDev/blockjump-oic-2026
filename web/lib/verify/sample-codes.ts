// Real sample certificates for the landing page of a hosted demo (the MOCK-* samples are for local and mock mode only).
// NEXT_PUBLIC_SAMPLE_CODES = comma-separated codes, each optionally followed by what it shows:
//   DPM-NN7J-NSC6:valid,DPM-24UE-A5JL:revoked,DPM-9RLH-MV9H:changed
// It is baked into the browser bundle at build time (a Docker build arg on Render).
import { looksLikeCode, normCode } from "./code";

export type SampleKind = "valid" | "changed" | "revoked";
export type SampleCode = { code: string; kind: SampleKind | null };

export function parseSampleCodes(raw: string | undefined): SampleCode[] {
  const out: SampleCode[] = [];
  for (const part of (raw ?? "").split(",")) {
    const [c, k] = part.split(":").map((s) => s.trim());
    if (!c || !looksLikeCode(c)) continue;
    const code = normCode(c);
    if (out.some((o) => o.code === code)) continue;
    const kind = k === "valid" || k === "changed" || k === "revoked" ? k : null;
    out.push({ code, kind });
    if (out.length === 6) break;
  }
  return out;
}

export const LIVE_SAMPLES = parseSampleCodes(process.env.NEXT_PUBLIC_SAMPLE_CODES);
