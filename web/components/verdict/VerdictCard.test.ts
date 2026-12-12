import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { VerifyOutcome } from "@/lib/verify/types";
import { ProofStrip, SchoolNotice, VerdictCard, VersionsCard } from "./VerdictCard";

const base = {
  verdict: "valid", notes: [], code: "URA-AAAA-BBBB",
  versions: [{ n: 1, status: "active", recordedAt: "2026-12-12T09:00:00.000Z", chainOk: true }],
  advanced: { certVersions: [{ n: 1, blockNumber: 5, chainOk: true }], mockChain: false },
  chain: { chainId: 31337 },
} as unknown as VerifyOutcome;
const forged = { ...base, verdict: "forged", notes: [{ key: "wrong_owner" }] } as unknown as VerifyOutcome;
const fileOnly = { ...base, verdict: "forged", notes: [{ key: "pdf_no_match" }] } as unknown as VerifyOutcome;
const render = (c: typeof VersionsCard | typeof ProofStrip | typeof SchoolNotice | typeof VerdictCard, r: VerifyOutcome) => renderToStaticMarkup(createElement(c, { r }));

describe("no green under a red record", () => {
  it("VersionsCard: green Active badge and green chain tick for a valid record, neutral for a failed one", () => {
    expect(render(VersionsCard, base)).toContain("vr-badge green");
    const h = render(VersionsCard, forged);
    expect(h).not.toContain("vr-badge green");
    expect(h).not.toContain("vr-ok");
    expect(h).toContain("vr-badge grey");
    expect(render(VersionsCard, fileOnly)).not.toContain("vr-badge green"); // red verdict: no green badge, even though the record is intact
  });
  it("ProofStrip: the record-found row is green only when the record passed", () => {
    expect(render(ProofStrip, base)).toContain('class="ok"');
    expect(render(ProofStrip, forged)).not.toContain('class="ok"');
    expect(render(ProofStrip, fileOnly)).toContain('class="neutral"'); // true, but a red verdict has no green tick
  });
});

describe("red verdict, proof panel", () => {
  it("file-only mismatch: the file step fails and the chain row is neutral, never ticked", () => {
    const h = render(ProofStrip, fileOnly);
    expect(h).toContain('class="bad"');
    expect(h).toContain('class="neutral"');
  });
  it("a valid record keeps the ticks", () => {
    const h = render(ProofStrip, base);
    expect(h).not.toContain('class="neutral"');
    expect(h).not.toContain('class="bad"');
  });
});

describe("unknown code", () => {
  const unknown = { ...base, verdict: "forged", versions: [], notes: [{ key: "not_registered" }, { key: "checked_record" }] } as unknown as VerifyOutcome;
  it("the card is the headline only: no bullet list, no 'drop the PDF below' line", () => {
    const h = render(VerdictCard, unknown);
    expect(h).toContain("<h1>");
    expect(h).not.toContain("<ul>");
    expect(h).not.toContain("vr-checked");
  });
});

describe("school suspended today", () => {
  const susp = { ...base, issuerStatusOnDay: "accredited", issuerStatusToday: "suspended" } as unknown as VerifyOutcome;
  it("shows an amber notice only for a valid certificate whose school is not accredited today", () => {
    expect(render(SchoolNotice, susp)).toContain("school-notice");
    expect(render(SchoolNotice, { ...susp, issuerStatusToday: "accredited" } as unknown as VerifyOutcome)).toBe("");
    expect(render(SchoolNotice, { ...susp, verdict: "revoked" } as unknown as VerifyOutcome)).toBe("");
    expect(render(SchoolNotice, base)).toBe("");
  });
  it("works with the verified status and with legacy accredited", () => {
    const v = (onDay: string, today: string) => ({ ...base, issuerStatusOnDay: onDay, issuerStatusToday: today }) as unknown as VerifyOutcome;
    expect(render(SchoolNotice, v("verified", "suspended")).match(/data-testid="school-notice"/g)).toHaveLength(1);
    expect(render(SchoolNotice, v("verified", "verified"))).toBe("");
    expect(render(SchoolNotice, v("accredited", "verified"))).toBe("");
    expect(render(SchoolNotice, v("accredited", "suspended"))).toContain("school-notice");
  });
});
