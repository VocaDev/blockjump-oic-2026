import { describe, expect, it } from "vitest";
import type { PublicRecord } from "@/lib/api/types";
import { askSchoolHref, inviteSchoolHref, issuerIdOf } from "./next-step";

const NAME = "Arta Krasniqi";
const decode = (href: string) => decodeURIComponent(href);
const rec = (raw: string): Pick<PublicRecord, "issuer"> => ({ issuer: { tarId: "t", name: "X", versions: [{ n: 1, raw: JSON.stringify({ issuerId: "ISS-A", status: "accredited" }), blockNumber: 1 }, { n: 2, raw, blockNumber: 2 }] } });

describe("next step on a non-green result", () => {
  it("ask the school: mailto to the stored contact, code in subject and body, no candidate name, all three languages", () => {
    for (const lang of ["sq", "en", "de"] as const) {
      const href = askSchoolHref({ code: "URA-7K2M-9QXD", origin: "https://ura.test", lang, issuerId: "ISS-A", contactEmail: "office@school.test" })!;
      expect(href.startsWith("mailto:office@school.test?subject=")).toBe(true);
      const text = decode(href);
      expect(text).toContain("URA-7K2M-9QXD");
      expect(text).toContain("https://ura.test/v/URA-7K2M-9QXD");
      expect(text).not.toContain(NAME);
      expect(text).not.toContain("Arta");
    }
  });

  it("without a stored contact it links to the school page with the code; without a school, nothing", () => {
    expect(askSchoolHref({ code: "URA-7K2M-9QXD", origin: "", lang: "en", issuerId: "ISS-A" })).toBe("/s/ISS-A?code=URA-7K2M-9QXD");
    expect(askSchoolHref({ code: "URA-7K2M-9QXD", origin: "", lang: "en", issuerId: null })).toBeNull();
    // a malformed contact is ignored, not put into a mailto
    expect(askSchoolHref({ code: "C", origin: "", lang: "en", issuerId: "ISS-A", contactEmail: "a@b,c@d" })).toBe("/s/ISS-A?code=C");
  });

  it("invite: a mailto with no recipient and a short text in each language, no code and no name", () => {
    const seen = new Set<string>();
    for (const lang of ["sq", "en", "de"] as const) {
      const href = inviteSchoolHref({ origin: "https://ura.test", lang });
      expect(href.startsWith("mailto:?subject=")).toBe(true);
      const text = decode(href);
      expect(text).toContain("https://ura.test");
      expect(text).toContain("250");
      expect(text).not.toMatch(/URA-[A-Z0-9]{4}/);
      seen.add(text);
    }
    expect(seen.size).toBe(3);
  });

  it("finds the school id in the latest issuer version, and ignores junk", () => {
    expect(issuerIdOf(rec(JSON.stringify({ issuerId: "ISS-B" })))).toBe("ISS-B");
    expect(issuerIdOf(rec("not json"))).toBeNull();
    expect(issuerIdOf(rec(JSON.stringify({ issuerId: "../x" })))).toBeNull();
    expect(issuerIdOf(null)).toBeNull();
  });
});
