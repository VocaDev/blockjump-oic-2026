import { describe, expect, it } from "vitest";
import { cleanColour, cleanIssuerId, cleanLogo, loadSchool, toSchoolPublic } from "./public";
import type { TarVersionRow } from "@/lib/registry/index-store";

const issuerRaw = (status: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({ type: "UraIssuer", issuerId: "ISS-A", name: "Demo College A", accreditationRef: "DEMO-ACC-1", status, effectiveFrom: "2026-01-01", organization_key: { public_key: "x" }, ...extra });

const row = (n: number, raw: string, blockNumber: number | null = n * 10, readBackOk = true): TarVersionRow =>
  ({ tarId: "urn:tar:eip155.31337:0xb1", n, raw, sha256: "00", blockNumber, readBackOk });

function deps(rows: TarVersionRow[]) {
  const queries: string[] = [];
  return {
    queries,
    pool: {
      query: async (sql: string) => {
        queries.push(sql);
        if (/FROM orgs/.test(sql)) return { rows: [{ id: "org-a", name: "Demo College A", issuer_id: "ISS-A", issuer_tar_id: "urn:tar:eip155.31337:0xb1", colour: "#2a52f5", logo_url: null, holder_name: "Arta Krasniqi" }] };
        return { rows: [{ total: 3, active: 2, holder_name: "Arta Krasniqi", code: "URA-7K2M-9QXD" }] };
      },
    } as never,
    registry: { index: { versions: async () => rows } },
    rpcUrl: "http://rpc.invalid",
  };
}

describe("public school page props", () => {
  it("carry the school, history and counts and no personal data", async () => {
    const d = deps([row(1, issuerRaw("accredited")), row(2, issuerRaw("suspended", { reason: "audit" }))]);
    const s = await loadSchool(d, "iss-a", async (_u, b) => `2026-12-0${b / 10}T10:00:00.000Z`);
    expect(s).not.toBeNull();
    expect(s!.status).toBe("suspended");
    expect(s!.history.map((h) => h.n)).toEqual([2, 1]);
    expect(s!.history[0]).toMatchObject({ reason: "audit", recordedAt: "2026-12-02T10:00:00.000Z" });
    expect(s!.certificates).toEqual({ total: 3, active: 2 });
    const json = JSON.stringify(s);
    for (const secret of ["Arta", "Krasniqi", "URA-7K2M", "holder", "organization_key", "public_key"]) expect(json).not.toContain(secret);
    // the SQL only ever counts: it never selects a holder column
    expect(d.queries.join(" ")).not.toMatch(/holder_name|holder_dob|grade|salt/);
  });

  it("whitelists TAR keys and ignores versions without a confirmed read-back", () => {
    const s = toSchoolPublic(
      { name: "X", issuerId: "ISS-X", colour: "red; background:url(x)", logo_url: "javascript:alert(1)" },
      [{ n: 1, raw: issuerRaw("accredited", { holderName: "Leak" }), blockNumber: 5 }],
      new Map(),
      { total: -4, active: 1.9 },
    )!;
    expect(s.colour).toBeNull();
    expect(s.logoUrl).toBeNull();
    expect(s.certificates).toEqual({ total: 0, active: 1 });
    expect(s.history[0].recordedAt).toBeNull();
    expect(JSON.stringify(s)).not.toContain("Leak");
  });

  it("is null for an unknown school, a bad id or no confirmed version", async () => {
    expect(await loadSchool(deps([]), "ISS-A")).toBeNull();
    expect(await loadSchool(deps([row(1, issuerRaw("accredited"), null)]), "ISS-A")).toBeNull();
    expect(await loadSchool(deps([row(1, issuerRaw("accredited"), 10, false)]), "ISS-A")).toBeNull();
    expect(await loadSchool(deps([row(1, issuerRaw("accredited"))]), "../etc/passwd")).toBeNull();
  });

  it("reads optional registration and accreditation from the latest confirmed issuer version", async () => {
    const accreditation = { body: "AKK", reference: "DEMO-ACC-1", validUntil: "2029-12-31" };
    const d = deps([
      row(1, issuerRaw("accredited")),
      row(2, issuerRaw("verified", { nui: "810000001", accreditation })),
      row(3, issuerRaw("verified", { nui: "810000099" }), 30, false),
    ]);
    expect(await loadSchool(d, "ISS-A", async () => null)).toMatchObject({ status: "verified", nui: "810000001", accreditation });
    const legacy = await loadSchool(deps([row(1, issuerRaw("accredited"))]), "ISS-A", async () => null);
    expect(legacy).not.toHaveProperty("nui");
    expect(legacy).not.toHaveProperty("accreditation");
  });

  it("validates ids, colours and logos", () => {
    expect(cleanIssuerId(" iss-a ")).toBe("ISS-A");
    expect(cleanIssuerId("a b")).toBeNull();
    expect(cleanColour("#2A52F5")).toBe("#2A52F5");
    expect(cleanColour("#fff")).toBeNull();
    expect(cleanLogo("https://x.test/l.png")).toBe("https://x.test/l.png");
    expect(cleanLogo("//evil.test/l.png")).toBeNull();
    expect(cleanLogo("data:image/png;base64,AA")).toBeNull();
  });
});

describe("public school page: who holds the signing key", () => {
  const props = (organization_key: Record<string, unknown>) =>
    toSchoolPublic({ name: "X", issuerId: "ISS-X" }, [{ n: 1, raw: issuerRaw("verified", { organization_key }), blockNumber: 5 }], new Map(), { total: 0, active: 0 })!;
  const key = { alg: "ES256", public_key: "MFkw", keyVersion: 2, keyCreatedAt: "2026-12-12T00:00:00Z", issued: "2026-12-12T00:00:00Z" };
  it("school, platform (older versions have no custody field) or nothing when no key is published", () => {
    expect(props({ ...key, custody: "school" }).keyCustody).toBe("school");
    expect(props(key).keyCustody).toBe("platform");
    expect(props({ ...key, custody: "anything" }).keyCustody).toBe("platform");
    expect(props({ public_key: "not-used-in-poc" })).not.toHaveProperty("keyCustody");
  });
});
