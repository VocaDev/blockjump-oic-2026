import { describe, expect, it } from "vitest";
import { applyIssuerChange } from "./change";
import {
  CODE_TTL_MS, MAX_ATTEMPTS, checkCode, domainMatches, hashCode, isFreeMailDomain, issueCode, normaliseWebsite, registrableDomain, validateSchoolEmail,
} from "./email";

describe("which email may speak for which website", () => {
  it("finds the registrable domain", () => {
    expect(registrableDomain("www.college.edu")).toBe("college.edu");
    expect(registrableDomain("mail.portal.college.edu")).toBe("college.edu");
    expect(registrableDomain("college.com.al")).toBe("college.com.al");
    expect(registrableDomain("www.college.co.uk")).toBe("college.co.uk");
  });

  it("accepts the domain itself and any subdomain", () => {
    expect(validateSchoolEmail("https://www.college.edu", "Registrar@college.edu")).toEqual({ website: "https://www.college.edu", email: "registrar@college.edu", domain: "college.edu" });
    expect(validateSchoolEmail("https://college.edu/en/home?x=1", "a@mail.college.edu").website).toBe("https://college.edu");
    expect(validateSchoolEmail("https://uni.com.al", "info@admissions.uni.com.al").domain).toBe("admissions.uni.com.al");
    expect(validateSchoolEmail("https://college-a.demo", "registrar@college-a.demo").domain).toBe("college-a.demo");
  });

  it.each(["gmail.com", "googlemail.com", "hotmail.com", "outlook.com", "outlook.al", "yahoo.com", "icloud.com", "proton.me", "protonmail.com", "live.com", "gmx.net", "gmx.de", "mail.yahoo.com"])(
    "refuses the free mailbox %s", (domain) => {
      expect(isFreeMailDomain(domain)).toBe(true);
      expect(() => validateSchoolEmail("https://college.edu", `someone@${domain}`)).toThrow(expect.objectContaining({ status: 400, code: "free_mail" }));
    });

  it.each(["x@college.edu.evil.com", "x@notcollege.edu", "x@college-edu.com", "x@evilcollege.edu", "x@college.org", "x@edu", "x@evil.com"])(
    "refuses the other or lookalike domain %s", (email) => {
      expect(() => validateSchoolEmail("https://college.edu", email)).toThrow(expect.objectContaining({ status: 400 }));
    });

  it("never matches a lookalike", () => {
    expect(domainMatches("college.edu", "www.college.edu")).toBe(true);
    expect(domainMatches("a.b.college.edu", "college.edu")).toBe(true);
    expect(domainMatches("college.edu.evil.com", "college.edu")).toBe(false);
    expect(domainMatches("xcollege.edu", "college.edu")).toBe(false);
  });

  it.each(["http://college.edu", "college.edu", "https://user:pw@college.edu", "https://college.edu:8443", "https://localhost", "https://127.0.0.1", "https://college", "javascript:alert(1)", "", 5, null])(
    "refuses the website %s", (site) => {
      expect(normaliseWebsite(site)).toBeNull();
      expect(() => validateSchoolEmail(site, "a@college.edu")).toThrow(expect.objectContaining({ code: "invalid_website" }));
    });

  it.each(["", "no-at.college.edu", "a b@college.edu", "a@@college.edu", "a@college.edu\nBcc: x@evil.com", null])("refuses the malformed email %s", (email) => {
    expect(() => validateSchoolEmail("https://college.edu", email)).toThrow(expect.objectContaining({ code: "invalid_email" }));
  });
});

describe("the code", () => {
  const t0 = 1_800_000_000_000;

  it("is 6 digits and only its salted SHA-256 hash is kept", () => {
    const { code, state } = issueCode(null, "a@college.edu", t0);
    expect(code).toMatch(/^[0-9]{6}$/);
    expect(JSON.stringify(state)).not.toContain(code);
    expect(state.hash).toBe(hashCode(code, state.salt));
    expect(state.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(issueCode(null, "a@college.edu", t0).state.salt).not.toBe(state.salt);
    expect(state.expiresAt).toBe(t0 + CODE_TTL_MS);
  });

  it("verifies the right code once, then it is spent", () => {
    const { code, state } = issueCode(null, "a@college.edu", t0);
    const r = checkCode(state, "a@college.edu", code, t0 + 1000);
    expect(r.ok).toBe(true);
    const again = checkCode(r.state, "a@college.edu", code, t0 + 2000);
    expect(again).toMatchObject({ ok: false, error: { code: "no_code" } });
  });

  it("expires after 15 minutes", () => {
    const { code, state } = issueCode(null, "a@college.edu", t0);
    expect(checkCode(state, "a@college.edu", code, t0 + CODE_TTL_MS).ok).toBe(true);
    expect(checkCode(state, "a@college.edu", code, t0 + CODE_TTL_MS + 1)).toMatchObject({ ok: false, error: { status: 410, code: "code_expired" } });
  });

  it("allows 5 wrong tries, then even the right code is dead", () => {
    const { code, state } = issueCode(null, "a@college.edu", t0);
    const wrong = code === "000000" ? "000001" : "000000";
    let s = state;
    for (let i = 1; i < MAX_ATTEMPTS; i++) {
      const r = checkCode(s, "a@college.edu", wrong, t0 + i);
      expect(r).toMatchObject({ ok: false, error: { code: "wrong_code" } });
      s = r.state!;
    }
    const last = checkCode(s, "a@college.edu", wrong, t0 + 10);
    expect(last).toMatchObject({ ok: false, error: { status: 429, code: "too_many_attempts" } });
    expect(checkCode(last.state, "a@college.edu", code, t0 + 11)).toMatchObject({ ok: false, error: { code: "no_code" } });
  });

  it("is for one address: another address, or no code yet, is refused", () => {
    const { code, state } = issueCode(null, "a@college.edu", t0);
    expect(checkCode(state, "b@college.edu", code, t0)).toMatchObject({ ok: false, error: { code: "no_code" } });
    expect(checkCode(null, "a@college.edu", code, t0)).toMatchObject({ ok: false, error: { code: "no_code" } });
    expect(checkCode(state, "a@college.edu", "12345", t0)).toMatchObject({ ok: false, error: { code: "wrong_code" } });
  });

  it("limits resends to one a minute and five an hour", () => {
    let state = issueCode(null, "a@college.edu", t0).state;
    expect(() => issueCode(state, "a@college.edu", t0 + 59_999)).toThrow(expect.objectContaining({ status: 429 }));
    for (let i = 1; i < 5; i++) state = issueCode(state, "a@college.edu", t0 + i * 61_000).state;
    expect(state.sent).toHaveLength(5);
    expect(() => issueCode(state, "a@college.edu", t0 + 5 * 61_000)).toThrow(expect.objectContaining({ status: 429, code: "too_many_requests" }));
    expect(issueCode(state, "a@college.edu", t0 + 3_600_001 + 4 * 61_000).state.sent).toHaveLength(1);
  });
});

describe("the Verifier needs a verified email", () => {
  const verify = { status: { status: "verified", effectiveFrom: "2026-12-12" } } as const;
  it("refuses to verify or reinstate without one (409)", () => {
    expect(() => applyIssuerChange({ status: "pending" }, "810000001", verify, false)).toThrow(expect.objectContaining({ status: 409, code: "email_not_verified" }));
    expect(applyIssuerChange({ status: "pending" }, "810000001", verify, true)).toMatchObject({ status: "verified" });
  });
  it("still lets the Verifier suspend a school without one", () => {
    expect(applyIssuerChange({ status: "verified" }, "810000001", { status: { status: "suspended", effectiveFrom: "2026-12-12", reason: "Review" } }, false)).toMatchObject({ status: "suspended" });
  });
});
