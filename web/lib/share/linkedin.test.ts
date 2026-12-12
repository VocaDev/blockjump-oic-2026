import { describe, expect, it } from "vitest";
import { graduateText, linkedInAddUrl, SHARE_LANGS, type ShareCert } from "./linkedin";

const cert: ShareCert = {
  programme: "Inxhinieri Softuerike & Çertifikim (Ë-niveli)",
  issuerName: "Universiteti i Mitrovicës «Isa Boletini»",
  issuedOn: "2026-06-05",
  code: "URA-2026-00042",
  verifyUrl: "https://ura.example/v/URA-2026-00042",
};

describe("linkedInAddUrl", () => {
  const u = new URL(linkedInAddUrl(cert));
  it("points at the Add to Profile certification form", () => {
    expect(u.origin + u.pathname).toBe("https://www.linkedin.com/profile/add");
    expect(u.searchParams.get("startTask")).toBe("CERTIFICATION_NAME");
  });
  it("round-trips ë, ç, &, parentheses and quotes", () => {
    expect(u.searchParams.get("name")).toBe(cert.programme);
    expect(u.searchParams.get("organizationName")).toBe(cert.issuerName);
    expect(u.searchParams.get("certUrl")).toBe(cert.verifyUrl);
    expect(u.searchParams.get("certId")).toBe(cert.code);
  });
  it("splits the issue date into year and a month without leading zero", () => {
    expect(u.searchParams.get("issueYear")).toBe("2026");
    expect(u.searchParams.get("issueMonth")).toBe("6");
  });
  it("percent-encodes (no raw spaces, '+' or '&' inside values)", () => {
    const raw = linkedInAddUrl(cert);
    expect(raw).not.toMatch(/\s|\+/);
    expect(raw).toContain("%C3%AB"); // ë
    expect(raw).toContain("%C3%87"); // Ç
    expect(raw).toContain("%26"); // &
  });
  it("carries only the allowed fields, never a holder name or other personal data", () => {
    const withExtras = { ...cert, holderName: "Arben Krasniqi", email: "a@b.c", grade: "10" } as ShareCert;
    const url = linkedInAddUrl(withExtras);
    expect([...new URL(url).searchParams.keys()].sort()).toEqual(
      ["certId", "certUrl", "issueMonth", "issueYear", "name", "organizationName", "startTask"],
    );
    expect(decodeURIComponent(url)).not.toMatch(/Arben|Krasniqi|a@b\.c/);
  });
  it("leaves out the date when it is not a valid YYYY-MM-DD", () => {
    const p = new URL(linkedInAddUrl({ ...cert, issuedOn: "soon" })).searchParams;
    expect(p.has("issueYear")).toBe(false);
  });
});

describe("graduateText", () => {
  it.each(SHARE_LANGS)("%s text has verify link, LinkedIn link, code and school", (lang) => {
    const t = graduateText(lang, { ...cert, holderName: "Arben" });
    expect(t).toContain(cert.verifyUrl);
    expect(t).toContain("https://www.linkedin.com/profile/add?");
    expect(t).toContain(cert.code);
    expect(t).toContain(cert.issuerName);
    expect(t).toContain("Arben");
  });
  it("greets without a name when the holder is unknown, and keeps the name out of the LinkedIn link", () => {
    const t = graduateText("en", { ...cert, holderName: "Arben" });
    const li = t.split("\n").find((l) => l.includes("linkedin.com/profile/add"))!;
    expect(li).not.toContain("Arben");
    expect(graduateText("en", cert).startsWith("Hello,")).toBe(true);
  });
  it("writes dates the local way", () => {
    expect(graduateText("de", cert)).toContain("5. Juni 2026");
    expect(graduateText("en", cert)).toContain("June 5, 2026");
    expect(graduateText("sq", cert)).toContain("5 qershor 2026");
  });
});
