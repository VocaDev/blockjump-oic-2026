import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { VerifyOutcome } from "@/lib/verify/types";
import { ProofStrip, VersionsCard } from "./VerdictCard";

const base = {
  verdict: "valid", notes: [], code: "URA-AAAA-BBBB",
  versions: [{ n: 1, status: "active", recordedAt: "2026-12-12T09:00:00.000Z", chainOk: true }],
  advanced: { certVersions: [{ n: 1, blockNumber: 5, chainOk: true }], mockChain: false },
  chain: { chainId: 31337 },
} as unknown as VerifyOutcome;
const forged = { ...base, verdict: "forged", notes: [{ key: "wrong_owner" }] } as unknown as VerifyOutcome;
const fileOnly = { ...base, verdict: "forged", notes: [{ key: "pdf_no_match" }] } as unknown as VerifyOutcome;
const render = (c: typeof VersionsCard | typeof ProofStrip, r: VerifyOutcome) => renderToStaticMarkup(createElement(c, { r }));

describe("no green under a red record", () => {
  it("VersionsCard: green Active badge and green chain tick for a valid record, neutral for a failed one", () => {
    expect(render(VersionsCard, base)).toContain("vr-badge green");
    const h = render(VersionsCard, forged);
    expect(h).not.toContain("vr-badge green");
    expect(h).not.toContain("vr-ok");
    expect(h).toContain("vr-badge grey");
    expect(render(VersionsCard, fileOnly)).toContain("vr-badge green"); // record intact: as today
  });
  it("ProofStrip: the record-found row is green only when the record passed", () => {
    expect(render(ProofStrip, base)).toContain('class="ok"');
    expect(render(ProofStrip, forged)).not.toContain('class="ok"');
    expect(render(ProofStrip, fileOnly)).toContain('class="ok"');
  });
});
