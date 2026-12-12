// Public school page data (/s/[issuer]). Everything here is public by design: the school's name, colour,
// its ISSUER TAR history and a count. A whitelist builds the page props, so a holder name, date of birth,
// grade or code can never reach the page, whatever the rows contain.
import { createPublicClient, http } from "viem";
import type { Pool } from "pg";
import type { TarVersionRow } from "@/lib/registry/index-store";
import { ensureEmailColumns } from "@/lib/issuers/email-schema";
import { ISSUER_STATUSES, isNui, readAccreditation, type Accreditation, type IssuerStatus } from "@/lib/issuers/details";
import { custodyOf, orgKeyOf, type KeyCustody } from "@/lib/tar/sig";

export type SchoolHistoryItem = {
  n: number;
  status: IssuerStatus;
  reason?: string;
  effectiveFrom?: string;
  blockNumber: number;
  /** ISO time of the block that holds this version; null when the chain could not be asked */
  recordedAt: string | null;
};
export type SchoolPublic = {
  issuerId: string;
  name: string;
  colour: string | null;
  logoUrl: string | null;
  nui?: string;
  /** domain only (never the address), shown once the school proved an email on it */
  emailDomain?: string;
  accreditation?: Accreditation;
  /** who holds the signing key published in the latest ISSUER version; absent = no key published yet */
  keyCustody?: KeyCustody;
  status: IssuerStatus;
  /** newest first */
  history: SchoolHistoryItem[];
  certificates: { total: number; active: number };
};

const STATUSES: readonly string[] = ISSUER_STATUSES;
const HEX_COLOUR = /^#[0-9a-fA-F]{6}$/;
const DOMAIN = /^[a-z0-9.-]{3,253}$/;
const ISSUER_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;

export const cleanIssuerId = (raw: string): string | null => {
  const s = raw.trim();
  return ISSUER_ID.test(s) ? s.toUpperCase() : null;
};
export const cleanColour = (c: unknown): string | null => (typeof c === "string" && HEX_COLOUR.test(c) ? c : null);
/** Only an https URL or a path of our own is shown as a logo. */
export const cleanLogo = (u: unknown): string | null =>
  typeof u === "string" && (/^https:\/\/[^\s"'<>]+$/.test(u) || /^\/[^\s"'<>/][^\s"'<>]*$/.test(u)) ? u : null;

const str = (v: unknown, max = 200): string | undefined => (typeof v === "string" && v ? v.slice(0, max) : undefined);

/** One ISSUER TAR version → a history row. Unknown keys are dropped. Returns null if it is not an issuer version. */
export function historyItem(v: { n: number; raw: string; blockNumber: number }, recordedAt: string | null): SchoolHistoryItem | null {
  let o: Record<string, unknown> | null;
  try { o = JSON.parse(v.raw) as Record<string, unknown>; } catch { return null; }
  if (typeof o?.status !== "string" || !STATUSES.includes(o.status)) return null;
  const reason = str(o.reason);
  const effectiveFrom = str(o.effectiveFrom, 10);
  return {
    n: v.n,
    status: o.status as IssuerStatus,
    ...(reason ? { reason } : {}),
    ...(effectiveFrom ? { effectiveFrom } : {}),
    blockNumber: v.blockNumber,
    recordedAt,
  };
}

type Org = { name: unknown; colour?: unknown; logo_url?: unknown; issuerId: string; emailDomain?: unknown };

/** The only place page props are assembled. */
export function toSchoolPublic(org: Org, versions: { n: number; raw: string; blockNumber: number }[], times: Map<number, string | null>, counts: { total: number; active: number }): SchoolPublic | null {
  const history = versions
    .map((v) => historyItem(v, times.get(v.blockNumber) ?? null))
    .filter((h): h is SchoolHistoryItem => !!h)
    .sort((a, b) => b.n - a.n);
  if (history.length === 0) return null;
  const latest = versions.find((v) => v.n === history[0].n)!;
  const data = JSON.parse(latest.raw) as Record<string, unknown>;
  const { nui, accreditation } = data;
  const badge = readAccreditation(accreditation);
  const key = orgKeyOf(data);
  return {
    issuerId: org.issuerId,
    name: String(org.name ?? "").slice(0, 120),
    colour: cleanColour(org.colour),
    logoUrl: cleanLogo(org.logo_url),
    ...(isNui(nui) ? { nui } : {}),
    ...(typeof org.emailDomain === "string" && DOMAIN.test(org.emailDomain) ? { emailDomain: org.emailDomain } : {}),
    ...(badge ? { accreditation: badge } : {}),
    ...(key ? { keyCustody: custodyOf(key) } : {}),
    status: history[0].status,
    history,
    certificates: { total: Math.max(0, Math.trunc(counts.total)), active: Math.max(0, Math.trunc(counts.active)) },
  };
}

const timeCache = new Map<number, string>();

/** Block time over RPC; 4 s timeout, no retry. A block's time never changes, so it is cached. */
export async function blockTimeIso(rpcUrl: string, blockNumber: number): Promise<string | null> {
  const hit = timeCache.get(blockNumber);
  if (hit) return hit;
  try {
    const client = createPublicClient({ transport: http(rpcUrl, { retryCount: 0, timeout: 4_000 }) });
    const b = await client.getBlock({ blockNumber: BigInt(blockNumber) });
    const iso = new Date(Number(b.timestamp) * 1000).toISOString();
    timeCache.set(blockNumber, iso);
    return iso;
  } catch {
    return null;
  }
}

export type SchoolDeps = {
  pool: Pick<Pool, "query">;
  registry: { index: { versions(tarId: string): Promise<TarVersionRow[]> } };
  rpcUrl: string;
};

/** Real mode: Postgres + our TAR index + the chain for block times. Null when there is no such school. */
export async function loadSchool(d: SchoolDeps, rawIssuerId: string, blockTime: (rpcUrl: string, block: number) => Promise<string | null> = blockTimeIso): Promise<SchoolPublic | null> {
  const issuerId = cleanIssuerId(rawIssuerId);
  if (!issuerId) return null;
  await ensureEmailColumns(d.pool as Pool);
  const { rows } = await d.pool.query(
    `SELECT id, name, issuer_id, issuer_tar_id, colour, logo_url,
       CASE WHEN email_verified_at IS NOT NULL THEN lower(split_part(contact_email, '@', 2)) END AS email_domain
     FROM orgs WHERE upper(issuer_id) = $1 AND kind = 'issuer'`,
    [issuerId],
  );
  const org = rows[0];
  if (!org?.issuer_tar_id) return null;
  const versions = (await d.registry.index.versions(org.issuer_tar_id))
    .filter((v) => v.readBackOk && v.blockNumber !== null)
    .map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber as number }));
  const recent = versions.slice(-20);
  const times = new Map<number, string | null>();
  await Promise.all(recent.map(async (v) => times.set(v.blockNumber, await blockTime(d.rpcUrl, v.blockNumber))));
  const c = await d.pool.query(
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE status = 'active')::int AS active FROM certificates WHERE org_id = $1`,
    [org.id],
  );
  return toSchoolPublic(
    { name: org.name, colour: org.colour, logo_url: org.logo_url, issuerId: org.issuer_id, emailDomain: org.email_domain },
    recent,
    times,
    { total: Number(c.rows[0]?.total ?? 0), active: Number(c.rows[0]?.active ?? 0) },
  );
}
