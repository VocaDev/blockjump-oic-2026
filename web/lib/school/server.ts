// Server-only entry for the school page: real mode (Postgres + Registry index) or mock mode.
import { isMock } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";
import { getDeps } from "@/lib/certs/deps";
import { cleanIssuerId, toSchoolPublic, loadSchool, type SchoolPublic } from "./public";

/** Same fake clock as the mock chain (lib/verify/chain.ts): a fixed start + 12 s per block. */
const MOCK_T0 = Date.parse("2026-12-12T08:00:00Z") / 1000;

function mockSchool(rawId: string): SchoolPublic | null {
  const id = cleanIssuerId(rawId);
  const s = store();
  const issuer = id ? s.issuers.find((i) => i.issuerId.toUpperCase() === id) : undefined;
  if (!issuer) return null;
  const rec = Object.values(s.records).find((r) => r.issuer.tarId === issuer.tarId);
  const versions = (rec?.issuer.versions ?? []).map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber }));
  const times = new Map(versions.map((v) => [v.blockNumber, new Date((MOCK_T0 + v.blockNumber * 12) * 1000).toISOString()] as const));
  const orgId = s.users.find((u) => u.orgName === issuer.name)?.orgId;
  const certs = s.certs.filter((c) => c.orgId === orgId);
  return toSchoolPublic(
    { name: issuer.name, issuerId: issuer.issuerId },
    versions,
    times,
    { total: certs.length, active: certs.filter((c) => c.summary.status === "active").length },
  );
}

export type SchoolResult = { school: SchoolPublic } | { school: null; unavailable: boolean };

export async function getSchool(rawId: string): Promise<SchoolResult> {
  try {
    const school = isMock() ? mockSchool(rawId) : await loadSchool(await getDeps(), rawId);
    return school ? { school } : { school: null, unavailable: false };
  } catch {
    return { school: null, unavailable: true };
  }
}
