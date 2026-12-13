import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DICTS } from "@/lib/i18n/dict";
import type { VerifyOutcome } from "@/lib/verify/types";
import { FourFacts } from "./FourFacts";

const sq = DICTS.sq as Record<string, string>;
const base = {
  verdict: "valid", notes: [], code: "URA-AAAA-BBBB", issuerName: "Demo College A", issuerStatusOnDay: "accredited", issuerStatusToday: "accredited",
  recordedAt: "2026-12-12T09:00:00.000Z", pdf: "not_given",
  versions: [{ n: 1, status: "active", recordedAt: "2026-12-12T09:00:00.000Z", chainOk: true }],
} as unknown as VerifyOutcome;
const html = (r: Partial<VerifyOutcome>, name: "unchecked" | "match" | "mismatch" = "unchecked") =>
  renderToStaticMarkup(createElement(FourFacts, { r: { ...base, ...r } as VerifyOutcome, name, nameInput: true }));
const tone = (h: string, fact: string) => new RegExp(`data-fact="${fact}" data-tone="(\\w+)"`).exec(h)?.[1];

describe("FourFacts under a red verdict", () => {
  it("a record that failed the check shows n/a for file and name too, even when the file matches", () => {
    const h = html({ verdict: "forged", notes: [{ key: "record_mismatch", params: { what: "certificate", n: 1 } }], pdf: "match_latest" }, "match");
    for (const f of ["issuer", "award", "file", "name"]) expect(tone(h, f)).toBe("grey");
    expect(h).not.toContain(sq["f4.file.latest"]);
    expect(h).not.toContain(sq["f4.name.match"]);
  });

  it("a file-only mismatch keeps the record facts and shows an expired award, not 'Active'", () => {
    const h = html({ verdict: "forged", notes: [{ key: "pdf_no_match" }], pdf: "no_match", expiresOn: "2020-01-01" });
    expect(tone(h, "issuer")).toBe("grey"); // a red verdict shows nothing green
    expect(tone(h, "award")).toBe("red");
    expect(h).toContain(sq["f4.award.expired"]);
    expect(h).not.toContain(sq["f4.award.active"]);
    expect(tone(h, "file")).toBe("red");
  });

  it("the key holder is shown as plain text, and a revoked record's valid signature is not green", () => {
    const signature = { state: "valid" as const, keyVersion: 2, fingerprint: "ab12 cd34", custody: "school" as const };
    expect(html({ signature })).toContain(sq["custody.school"]);
    const revoked = html({ verdict: "revoked", signature, versions: [{ n: 1, status: "revoked", recordedAt: "2026-12-12T09:00:00.000Z", chainOk: true }] } as Partial<VerifyOutcome>);
    expect(tone(revoked, "sig")).toBe("grey");
    expect(revoked).toContain(sq["custody.school"]);
  });

  it("a normal valid record is unchanged", () => {
    const h = html({ pdf: "match_latest" }, "match");
    expect([tone(h, "issuer"), tone(h, "award"), tone(h, "file"), tone(h, "name")]).toEqual(["green", "green", "green", "green"]);
    expect(h).not.toContain(sq["school.noAccreditation"]);
  });

  it("shows NUI and neutral optional accreditation text for a verified school", () => {
    const h = html({ issuerStatusOnDay: "accredited", issuerStatusToday: "verified", issuerNui: "810000003" });
    expect(tone(h, "issuer")).toBe("green");
    expect(h).toContain("NUI 810000003");
    expect(h).toContain(`<small>${sq["school.noAccreditation"]}</small>`);
    expect(h).not.toContain(sq["f4.issuer.today"].split("{status}")[0]);
  });

  it("labels an expired accreditation without changing the issuer tone", () => {
    const h = html({ issuerAccreditation: { body: "AKK", reference: "DEMO-ACC-1", validUntil: "2000-01-01" } });
    expect(tone(h, "issuer")).toBe("green");
    expect(h).toContain(`<span class="vr-badge grey">${sq["school.accreditationExpired"].replace("{body}", "AKK").replace("{reference}", "DEMO-ACC-1")}</span>`);
    expect(h).not.toContain(sq["school.noAccreditation"]);
  });
});

describe("FourFacts name check", () => {
  it("a name that does not match is amber, never red, even next to a green record", () => {
    const h = html({}, "mismatch");
    expect(tone(h, "issuer")).toBe("green");
    expect(tone(h, "name")).toBe("amber");
    expect(h).toContain(sq["f4.name.mismatch"]);
  });
});
