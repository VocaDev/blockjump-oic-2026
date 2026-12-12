// T1 (Tringa): demo results for /v/MOCK-VALID … /v/MOCK-NOTACC, one per verdict.
// They are built by the REAL decideVerdict from hand-made facts, so they never drift from the engine.
// The page labels them "Demo example, not a real record".
import { decideVerdict } from "../decide";
import type { Facts, TarFacts, VerifyOutcome, VersionFacts } from "../types";

const T = (iso: string) => Date.parse(iso) / 1000;
const CERT = "0x5fbdb2315678afecb367f032d93f642f64180aa3";
const ISSUER = "0xe7f1725e7734ce288f8367e1bb143e90bb3f0512";
const OWNER = "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";
const PDF1 = "3b7a5c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b";
const PDF2 = "9c41aa07de5b6f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e";

/** Deterministic 64-hex string that looks like a SHA-256 (demo only; xorshift32). */
function demoHex(seed: number): string {
  let x = (seed * 2654435761) >>> 0 || 1;
  let out = "";
  while (out.length < 64) {
    x ^= x << 13; x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5; x >>>= 0;
    out += x.toString(16).padStart(8, "0");
  }
  return out.slice(0, 64);
}

function v(n: number, blockNumber: number, at: string, data: Record<string, unknown>, ok = true): VersionFacts {
  const sha = demoHex(n * 7919 + blockNumber);
  return { n, raw: JSON.stringify(data), blockNumber, sha256: sha, chainChecksum: ok ? sha : "f".repeat(64), chainOk: ok, blockTime: T(at), data };
}

const certData = (code: string, extra: Record<string, unknown> = {}) => ({
  "@context": "urn:tar:eip155.31337:0x00000000000000000000000000000000000000a2",
  type: "UraCertificate",
  code,
  issuerId: "ISS-A",
  issuerTar: `urn:tar:eip155.31337:${ISSUER}`,
  programme: "Nursing Assistant (Level 4)",
  issuedOn: "2026-12-12",
  holderHash: "sha256:demo",
  pdfSha256: PDF1,
  status: "active",
  supersedes: 0,
  reason: "",
  ...extra,
});
const issuerData = (status: string, extra: Record<string, unknown> = {}) => ({
  type: "UraIssuer",
  issuerId: "ISS-A",
  name: "Demo College A",
  accreditationRef: "DEMO-ACC-2024-17",
  status,
  effectiveFrom: "2024-09-01",
  ...extra,
});

function tar(contract: string, versions: VersionFacts[]): TarFacts {
  return { tarId: `urn:tar:eip155.31337:${contract}`, contract, owner: OWNER, total: versions.length, versions };
}

function facts(code: string, certVersions: VersionFacts[], issuerVersions: VersionFacts[], pdfSha256?: string): Facts {
  return {
    code,
    found: true,
    chainId: 31337,
    viaProxy: false,
    cert: tar(CERT, certVersions),
    issuer: { ...tar(ISSUER, issuerVersions), name: "Demo College A" },
    pdfSha256,
  };
}

const accredited = v(1, 12, "2026-12-12T08:02:24Z", issuerData("accredited"));

const SAMPLES: Record<string, Facts> = {
  "MOCK-VALID": facts(
    "MOCK-VALID",
    [v(1, 20, "2026-12-12T08:04:00Z", certData("MOCK-VALID"))],
    [accredited, v(2, 40, "2026-12-13T09:10:00Z", issuerData("suspended", { effectiveFrom: "2026-12-13", reason: "accreditation lapsed" }))],
  ),
  "MOCK-CHANGED": facts(
    "MOCK-CHANGED",
    [
      v(1, 21, "2026-12-12T08:04:12Z", certData("MOCK-CHANGED")),
      v(2, 31, "2026-12-12T10:30:00Z", certData("MOCK-CHANGED", { pdfSha256: PDF2, supersedes: 1, reason: "grade corrected" })),
    ],
    [accredited],
  ),
  "MOCK-REVOKED": facts(
    "MOCK-REVOKED",
    [
      v(1, 22, "2026-12-12T08:04:24Z", certData("MOCK-REVOKED")),
      v(2, 32, "2026-12-12T11:15:00Z", certData("MOCK-REVOKED", { status: "revoked", supersedes: 1, reason: "issued in error" })),
    ],
    [accredited],
  ),
  "MOCK-FORGED": facts("MOCK-FORGED", [v(1, 23, "2026-12-12T08:04:36Z", certData("MOCK-FORGED"))], [accredited], "0".repeat(64)),
  "MOCK-NOTACC": facts(
    "MOCK-NOTACC",
    [v(1, 45, "2026-12-13T09:20:00Z", certData("MOCK-NOTACC", { issuedOn: "2026-12-13" }))],
    [accredited, v(2, 40, "2026-12-13T09:10:00Z", issuerData("suspended", { effectiveFrom: "2026-12-13", reason: "accreditation lapsed" }))],
  ),
};

export const MOCK_CODES = Object.keys(SAMPLES);

/** Demo outcome for a MOCK-* code; null for any other code. With a PDF: MOCK-VALID's file is PDF1. */
export function mockOutcome(code: string, pdfSha256?: string): VerifyOutcome | null {
  const f = SAMPLES[code];
  if (!f) return null;
  const withPdf = pdfSha256 !== undefined && code !== "MOCK-FORGED" ? { ...f, pdfSha256 } : f;
  return decideVerdict(withPdf, { rpc: "none (demo example)", mockChain: true, recordSource: "mock" });
}

/** MOCK-* sample pages exist in dev or when NEXT_PUBLIC_API_MOCK=1; a production build without the flag treats them as unknown codes. */
export const SAMPLES_ENABLED = process.env.NEXT_PUBLIC_API_MOCK === "1" || process.env.NODE_ENV !== "production";
