import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { VerifyOutcome } from "@/lib/verify/types";
import { AdvancedPanel } from "./Advanced";
import { FourFacts } from "./FourFacts";
import { NameCheck } from "./NameCheck";
import { PdfDrop } from "./PdfDrop";
import { ProofStrip, VersionsCard } from "./VerdictCard";

// The rule for /v: a red verdict never shows a green or positive-looking sub-result, in any component.
const ver = (n: number, status: string) => ({ n, status, recordedAt: "2026-12-12T09:00:00.000Z", chainOk: true });
const base = {
  verdict: "valid", notes: [], code: "URA-AAAA-BBBB", issuerName: "Demo College A", issuerStatusOnDay: "accredited", issuerStatusToday: "accredited",
  recordedAt: "2026-12-12T09:00:00.000Z", pdf: "match_latest",
  versions: [ver(1, "active"), ver(2, "revoked")],
  advanced: { certVersions: [{ n: 1, blockNumber: 5, chainOk: true, sha256: "a", chainChecksum: "a" }], issuerVersions: [], mockChain: false, recordSource: "api", certVersionsRaw: [] },
  chain: { chainId: 31337 },
} as unknown as VerifyOutcome;

const reds: [string, Partial<VerifyOutcome>][] = [
  ["revoked", { verdict: "revoked" }],
  ["expired", { verdict: "expired" }],
  ["forged (record)", { verdict: "forged", notes: [{ key: "record_mismatch" }] as never }],
  ["forged (file only)", { verdict: "forged", notes: [{ key: "pdf_no_match" }] as never, pdf: "no_match" }],
  ["not accredited on the day", { verdict: "not_accredited_on_day", issuerStatusOnDay: "suspended" }],
];
const GREEN = [/vr-ok/, /class="ok"/, /vr-badge green/, /data-tone="green"/, /vr-name-ok/, /#079455/];
const noGreen = (h: string) => { for (const g of GREEN) expect(h, String(g)).not.toMatch(g); };

describe.each(reds)("no green under a red verdict: %s", (_name, patch) => {
  const r = { ...base, ...patch } as VerifyOutcome;
  it("proof panel and versions", () => {
    noGreen(renderToStaticMarkup(createElement(ProofStrip, { r })));
    noGreen(renderToStaticMarkup(createElement(VersionsCard, { r })));
  });
  it("four facts, even when the file matches and the name was confirmed", () => {
    noGreen(renderToStaticMarkup(createElement(FourFacts, { r, name: "match", nameInput: true })));
  });
  it("file result, name result and the auditors' table", () => {
    const file = { name: "x.pdf", bytes: new Uint8Array() };
    noGreen(renderToStaticMarkup(createElement(PdfDrop, { file, onFile: () => {}, pdfResult: "match_latest", busy: false, noGreen: true })));
    noGreen(renderToStaticMarkup(createElement(NameCheck, { code: r.code, name: "x", onName: () => {}, state: "match", onState: () => {}, noGreen: true })));
    noGreen(renderToStaticMarkup(createElement(AdvancedPanel, { r, open: true })));
  });
});

describe("the same components stay green under a valid verdict", () => {
  it("valid shows its ticks", () => {
    const r = { ...base, versions: [ver(1, "active")] } as VerifyOutcome;
    expect(renderToStaticMarkup(createElement(ProofStrip, { r }))).toContain('class="ok"');
    expect(renderToStaticMarkup(createElement(FourFacts, { r, name: "match", nameInput: true }))).toContain('data-tone="green"');
  });
});
