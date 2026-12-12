// A7: certificates, issuers and the public record, on Postgres + the Registry (real mode).
// Order of every write: Registry (with chain read-back) FIRST, our DB after. A failed read-back
// throws RegistryError (502) and leaves nothing behind that says "issued".
import { createHash } from "node:crypto";
import type { Pool } from "pg";
import type { CertSummary, IssueCertBody, IssuerStatusBody, IssuerSummary, Me, PublicRecord, UpdateCertBody } from "@/lib/api/types";
import { HttpError } from "@/lib/api/errors";
import { audit } from "@/lib/auth/service";
import { parseTarId } from "@/lib/chain/client";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { findTemplate } from "@/lib/templates/store";
import type { Registry } from "@/lib/registry/client";
import { getOrCreateKey, orgKeyField, signingKey } from "@/lib/keys";
import { orgKeyOf, signTar } from "@/lib/tar/sig";
import { applyIssuerChange, requireVerifiedSchool, type IssuerChange } from "@/lib/issuers/change";
import { isNui, isVerified, readAccreditation, type Accreditation } from "@/lib/issuers/details";
import { ensureNuiColumns } from "@/lib/issuers/schema";
import { ensureEmailColumns } from "@/lib/issuers/email-schema";
import { checkCode, codeEmail, emailDomainOf, issueCode, validateSchoolEmail, type CodeState } from "@/lib/issuers/email";
import { sendMail } from "@/lib/mail/send";
import { buildCertTar, buildIssuerTar, holderHash, newCode, newSalt, type IssuerStatus } from "./tar";

export { HttpError };

export type Deps = {
  pool: Pool;
  registry: Registry;
  certProfileTar: string;
  issuerProfileTar: string;
  /** QR base, fixed before seeding because it is inside the hashed PDF */
  verifyBase: string;
  /** what the BROWSER uses to read the chain */
  rpcUrl: string;
  explorerBase?: string;
};

const sha256Bytes = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

// One write per TAR at a time (a PUT reads the latest version first).
const globals = globalThis as typeof globalThis & { uraWriteLocks?: Map<string, Promise<unknown>> };
const locks = globals.uraWriteLocks ??= new Map();
async function withLock<T>(key: string, job: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve();
  const run = prev.then(job, job);
  const tail = run.catch(() => undefined);
  locks.set(key, tail);
  try {
    return await run;
  } finally {
    if (locks.get(key) === tail) locks.delete(key);
  }
}

type IssuerOrg = {
  id: string; name: string; issuerId: string; tarId: string | null; colour: string | null; nui: string | null; needsVerification: boolean;
  website: string | null; contactEmail: string | null; emailVerified: boolean;
};

async function issuerOrgBy(pool: Pool, col: "id" | "issuer_id", value: string): Promise<IssuerOrg | null> {
  await ensureNuiColumns(pool);
  await ensureEmailColumns(pool);
  const { rows } = await pool.query(
    `SELECT id, name, issuer_id, issuer_tar_id, colour, nui, nui_needs_verification, website, contact_email, email_verified_at FROM orgs WHERE ${col} = $1 AND kind = 'issuer'`,
    [value],
  );
  const r = rows[0];
  if (!r) return null;
  return { id: r.id, name: r.name, issuerId: r.issuer_id, tarId: r.issuer_tar_id, colour: r.colour, nui: r.nui, needsVerification: r.nui_needs_verification,
    website: r.website ?? null, contactEmail: r.contact_email ?? null, emailVerified: Boolean(r.email_verified_at && r.contact_email) };
}

type IssuerFacts = { status: IssuerStatus; version: number; data: Record<string, unknown> };

/** Latest ISSUER version we wrote (read-back confirmed). */
async function issuerFacts(d: Deps, tarId: string | null): Promise<IssuerFacts> {
  if (!tarId) return { status: "pending", version: 0, data: {} };
  const v = (await d.registry.index.versions(tarId)).filter((x) => x.readBackOk).at(-1);
  if (!v) throw new HttpError(409, "issuer_not_registered", `No confirmed version of ${tarId} in our index: run the seed`);
  const data = JSON.parse(v.raw) as Record<string, unknown>;
  return { status: data.status as IssuerStatus, version: v.n, data };
}

function currentStatus(org: IssuerOrg, facts: IssuerFacts): IssuerStatus {
  return org.needsVerification && isVerified(facts.status) ? "pending" : facts.status;
}

function issuerSummary(org: IssuerOrg, facts: IssuerFacts): IssuerSummary {
  const accreditation = readAccreditation(facts.data.accreditation);
  return { issuerId: org.issuerId, tarId: org.tarId ?? "", name: org.name, orgId: org.id, nui: org.nui,
    status: currentStatus(org, facts), version: facts.version, ...(accreditation ? { accreditation } : {}),
    website: org.website, emailVerified: org.emailVerified, emailDomain: org.emailVerified && org.contactEmail ? emailDomainOf(org.contactEmail) : null };
}

/** The school's own view: the same plus the address itself (never public). */
const ownSummary = (org: IssuerOrg, facts: IssuerFacts): IssuerSummary => ({ ...issuerSummary(org, facts), contactEmail: org.contactEmail });

async function ownIssuer(d: Deps, user: Me): Promise<IssuerOrg> {
  const org = await issuerOrgBy(d.pool, "id", user.orgId);
  if (!org) throw new HttpError(403, "forbidden", "Your organisation is not an issuer");
  return org;
}

/**
 * The school's signing key, published in its ISSUER TAR before first use: if the latest confirmed ISSUER
 * version does not carry the current public key, a new ISSUER version (same status) is written first.
 * So the verify page always finds the key in the ISSUER version in force at the certificate's block.
 */
async function issuerSigner(d: Deps, org: IssuerOrg & { tarId: string }): Promise<{ key: CryptoKey; keyVersion: number }> {
  const k = await getOrCreateKey(d.pool, org.id);
  await withLock(org.tarId, async () => {
    const f = await issuerFacts(d, org.tarId);
    const published = orgKeyOf(f.data);
    if (published?.public_key === k.publicSpki && published.keyVersion === k.keyVersion) return;
    const issued = String((f.data.organization_key as { issued?: string } | undefined)?.issued ?? "1970-01-01T00:00:00Z");
    await d.registry.put(org.tarId, {
      ...f.data,
      organization_key: orgKeyField(k, issued),
      keyVersion: k.keyVersion,
      reason: `signing key v${k.keyVersion} published`,
    });
  });
  return { key: await signingKey(d.pool, org.id, k.keyVersion), keyVersion: k.keyVersion };
}

type CertRow = {
  template_id: string | null;
  uploaded: boolean;
  code: string; org_id: string; tar_id: string; holder_name: string; holder_dob: string; salt: string;
  programme: string; grade: string | null; issued_on: string; latest_version: number; status: "active" | "revoked";
  expires_on?: string | null;
};
const CERT_COLS = `code, org_id, tar_id, holder_name, holder_dob, salt, programme, grade, to_char(issued_on, 'YYYY-MM-DD') AS issued_on, latest_version, status, template_id,
  EXISTS (SELECT 1 FROM tar_versions first_version WHERE first_version.tar_id = certificates.tar_id
          AND first_version.n = 1 AND first_version.raw::jsonb->>'documentSource' = 'issuer_upload') AS uploaded`;

function summary(d: Deps, r: CertRow, warning?: string): CertSummary {
  return {
    ...(r.uploaded ? { documentSource: "issuer_upload" as const } : {}),
    code: r.code,
    tarId: r.tar_id,
    version: r.latest_version,
    status: r.status,
    holderName: r.holder_name,
    programme: r.programme,
    issuedOn: r.issued_on,
    ...(r.expires_on ? { expiresOn: r.expires_on } : {}),
    verifyUrl: `${d.verifyBase.replace(/\/+$/, "")}/v/${r.code}`,
    pdfUrl: `/api/certs/${r.code}/pdf`,
    readBack: true, // rows only exist after a confirmed read-back
    ...(warning ? { warning } : {}),
  };
}

export async function listCerts(d: Deps, user: Me): Promise<CertSummary[]> {
  const { rows } = await d.pool.query(
    `SELECT ${CERT_COLS}, (SELECT v.raw::jsonb ->> 'expiresOn' FROM tar_versions v
       WHERE v.tar_id = certificates.tar_id AND v.n = certificates.latest_version AND v.read_back_ok) AS expires_on
     FROM certificates WHERE org_id = $1 ORDER BY issued_on DESC, code`, [user.orgId],
  );
  return rows.map((r) => summary(d, r));
}

export async function issueCert(d: Deps, user: Me, b: IssueCertBody, originalPdf?: Uint8Array): Promise<CertSummary> {
  if (originalPdf && b.templateId !== undefined)
    throw new HttpError(400, "unexpected_template", "Choose a design only when generating a new PDF.");
  return withLock(`issuer:${user.orgId}`, async () => {
    const org = await ownIssuer(d, user);
    const facts = await issuerFacts(d, org.tarId);
    requireVerifiedSchool(currentStatus(org, facts));
    if (!org.tarId) throw new HttpError(403, "school_not_verified", "Your school has no verified issuer record.");
    if (originalPdf) {
      const match = await d.pool.query<{ code: string }>(
        `SELECT c.code FROM certificates c JOIN tar_versions v ON c.tar_id = v.tar_id
         WHERE c.org_id = $1 AND v.read_back_ok AND v.raw::jsonb->>'pdfSha256' = $2 LIMIT 1`,
        [user.orgId, sha256Bytes(originalPdf)],
      );
      if (match.rows[0]) throw new HttpError(409, "already_registered", `Your school already registered this PDF as ${match.rows[0].code}.`);
    }
    return registerCertificate(d, user, { ...org, tarId: org.tarId }, facts, b, originalPdf);
  });
}

/** Used by the seed to create the historical suspended-school example. */
export async function issueSeedSuspendedCertificate(d: Deps, user: Me, b: IssueCertBody): Promise<CertSummary> {
  return withLock(`issuer:${user.orgId}`, async () => {
    const org = await ownIssuer(d, user);
    const facts = await issuerFacts(d, org.tarId);
    if (org.id !== "org-b" || !org.tarId || facts.status !== "suspended")
      throw new Error("The suspended seed example requires Demo College B to be suspended.");
    return registerCertificate(d, user, { ...org, tarId: org.tarId }, facts, b);
  });
}

async function registerCertificate(d: Deps, user: Me, org: IssuerOrg & { tarId: string }, facts: IssuerFacts, b: IssueCertBody, originalPdf?: Uint8Array): Promise<CertSummary> {
  const template = b.templateId === undefined ? null : await findTemplate(d.pool, user.orgId, b.templateId);
  if (b.templateId !== undefined && !template) throw new HttpError(404, "template_missing", "This design is unavailable.");
  let code = newCode();
  for (let i = 0; i < 5; i++) {
    const hit = await d.pool.query("SELECT 1 FROM certificates WHERE code = $1", [code]);
    if (hit.rowCount === 0) break;
    code = newCode();
  }
  const salt = newSalt();
  const verifyUrl = `${d.verifyBase.replace(/\/+$/, "")}/v/${code}`;
  const pdf = originalPdf ?? await renderCertificatePdf({
    code, holderName: b.holderName, programme: b.programme, grade: b.grade, issuedOn: b.issuedOn,
    expiresOn: b.expiresOn,
    issuerName: org.name, verifyUrl, accreditationRef: String(facts.data.accreditationRef ?? ""), colour: org.colour ?? undefined,
  }, template);

  const tar = buildCertTar({
    profileTar: d.certProfileTar, code, issuerId: org.issuerId, issuerTar: org.tarId, programme: b.programme, issuedOn: b.issuedOn,
    expiresOn: b.expiresOn,
    holderHash: holderHash(salt, b.holderName, b.holderDob), pdfSha256: sha256Bytes(pdf), status: "active", supersedes: 0, reason: "",
  });
  const signer = await issuerSigner(d, org);
  const w = await d.registry.post(await signTar(originalPdf ? { ...tar, documentSource: "issuer_upload" } : tar, signer.key, signer.keyVersion));

  const { rows } = await d.pool.query(
    `INSERT INTO certificates (code, org_id, tar_id, holder_name, holder_dob, salt, programme, grade, issued_on, latest_version, status, pdf, template_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,1,'active',$10,$11) RETURNING ${CERT_COLS}`,
    [code, org.id, w.tarId, b.holderName, b.holderDob, salt, b.programme, b.grade, b.issuedOn, Buffer.from(pdf), b.templateId ?? null],
  );
  await audit(d.pool, user.id, "issue", code);
  return summary(d, { ...rows[0], expires_on: b.expiresOn });
}

export async function updateCert(d: Deps, user: Me, rawCode: string, b: UpdateCertBody, replacement?: Uint8Array): Promise<CertSummary> {
  const code = rawCode;
  const found = await d.pool.query(`SELECT ${CERT_COLS} FROM certificates WHERE code = $1 AND org_id = $2`, [code, user.orgId]);
  if (!found.rows[0]) throw new HttpError(404, "not_found", `No certificate ${code} in your organisation`);
  return withLock(`issuer:${user.orgId}`, () => withLock(found.rows[0].tar_id, async () => {
    const org = await ownIssuer(d, user);
    const facts = b.action === "correct" ? await issuerFacts(d, org.tarId) : undefined;
    if (facts) requireVerifiedSchool(currentStatus(org, facts));
    if (!org.tarId) throw new HttpError(409, "issuer_not_registered", "Your school has no issuer record.");
    const cur = (await d.pool.query(`SELECT ${CERT_COLS} FROM certificates WHERE code = $1`, [code])).rows[0] as CertRow;
    if (cur.status === "revoked") throw new HttpError(409, "already_revoked", `${code} is already revoked`);
    const last = (await d.registry.index.versions(cur.tar_id)).filter((x) => x.readBackOk).at(-1);
    if (!last) throw new HttpError(409, "no_confirmed_version", `No confirmed version of ${cur.tar_id} in our index`);
    const prev = JSON.parse(last.raw) as Record<string, unknown>;
    const expiresOn = typeof prev.expiresOn === "string" ? prev.expiresOn : undefined;
    if (prev.documentSource === "issuer_upload" && b.action === "correct" && !replacement)
      throw new HttpError(400, "replacement_required", "Select the corrected original PDF for this version.");
    if (replacement && (prev.documentSource !== "issuer_upload" || b.action !== "correct"))
      throw new HttpError(400, "unexpected_pdf", "A replacement file applies only to a correction of an uploaded original.");

    let next: Record<string, unknown>;
    let grade = cur.grade;
    let pdf: Uint8Array | null = null;
    if (b.action === "revoke") {
      next = { ...prev, status: "revoked", supersedes: last.n, reason: b.reason };
    } else {
      grade = b.grade ?? cur.grade ?? "";
      const template = cur.template_id ? await findTemplate(d.pool, user.orgId, cur.template_id, true) : null;
      if (cur.template_id && !template) throw new HttpError(409, "template_missing", "The original design is unavailable.");
      pdf = replacement ?? await renderCertificatePdf({
        code, holderName: cur.holder_name, programme: cur.programme, grade, issuedOn: cur.issued_on, issuerName: org.name,
        expiresOn,
        verifyUrl: `${d.verifyBase.replace(/\/+$/, "")}/v/${code}`, accreditationRef: String(facts?.data.accreditationRef ?? ""), colour: org.colour ?? undefined,
      }, template);
      next = { ...prev, status: "active", supersedes: last.n, reason: b.reason, pdfSha256: sha256Bytes(pdf) };
    }
    const signer = await issuerSigner(d, { ...org, tarId: org.tarId });
    const w = await d.registry.put(cur.tar_id, await signTar(next, signer.key, signer.keyVersion));
    const status = b.action === "revoke" ? "revoked" : "active";
    const { rows } = await d.pool.query(
      `UPDATE certificates SET latest_version = $2, status = $3, grade = $4, pdf = COALESCE($5, pdf) WHERE code = $1 RETURNING ${CERT_COLS}`,
      [code, w.version, status, grade, pdf ? Buffer.from(pdf) : null],
    );
    await audit(d.pool, user.id, b.action, code);
    return summary(d, { ...rows[0], expires_on: expiresOn });
  }));
}

export async function certPdf(d: Deps, user: Me, code: string): Promise<Buffer> {
  const { rows } = await d.pool.query("SELECT pdf FROM certificates WHERE code = $1 AND org_id = $2", [code, user.orgId]);
  if (!rows[0]) throw new HttpError(404, "not_found", `No certificate ${code} in your organisation`);
  if (!rows[0].pdf) throw new HttpError(404, "not_found", `No PDF stored for ${code}`);
  return rows[0].pdf as Buffer;
}

export async function listIssuers(d: Deps, user?: Me): Promise<IssuerSummary[]> {
  const { rows } = await d.pool.query("SELECT id FROM orgs WHERE kind = 'issuer' AND issuer_id IS NOT NULL ORDER BY issuer_id");
  const out: IssuerSummary[] = [];
  for (const r of rows) {
    const org = (await issuerOrgBy(d.pool, "id", r.id))!;
    if (!org) continue;
    const facts = await issuerFacts(d, org.tarId);
    const summary = issuerSummary(org, facts);
    if (user && user.role !== "accreditor" && user.orgId !== org.id)
      summary.nui = isNui(facts.data.nui) ? facts.data.nui : null;
    out.push(summary);
  }
  return out;
}

export async function getIssuerProfile(d: Deps, user: Me): Promise<IssuerSummary> {
  const org = await ownIssuer(d, user);
  return ownSummary(org, await issuerFacts(d, org.tarId));
}

type CodeRow = { state: CodeState } | undefined;
const loadCode = async (d: Deps, orgId: string): Promise<CodeState | null> =>
  ((await d.pool.query("SELECT state FROM school_email_codes WHERE org_id = $1", [orgId])).rows[0] as CodeRow)?.state ?? null;
const saveCode = (d: Deps, orgId: string, state: CodeState) =>
  d.pool.query("INSERT INTO school_email_codes (org_id, state) VALUES ($1, $2) ON CONFLICT (org_id) DO UPDATE SET state = $2", [orgId, JSON.stringify(state)]);

/**
 * Website + contact email in, a 6-digit code out (by email). Only a salted hash of the code is stored.
 * A new address or website resets the verification; asking again for the same unverified address sends a fresh code.
 */
export async function sendSchoolEmailCode(d: Deps, user: Me, b: { website?: unknown; email?: unknown }): Promise<IssuerSummary> {
  const v = validateSchoolEmail(b.website, b.email);
  return withLock(`issuer:${user.orgId}`, async () => {
    const org = await ownIssuer(d, user);
    const facts = await issuerFacts(d, org.tarId);
    if (org.emailVerified && org.website === v.website && org.contactEmail === v.email) return ownSummary(org, facts);
    const { code, state } = issueCode(await loadCode(d, org.id), v.email);
    try {
      await sendMail({ to: v.email, ...codeEmail(code, org.name) });
    } catch (e) {
      console.error("[mail] send failed:", e instanceof Error ? e.message : e);
      throw new HttpError(502, "mail_failed", "We could not send the email. Check the address and try again in a minute.");
    }
    await d.pool.query("UPDATE orgs SET website = $2, contact_email = $3, email_verified_at = NULL WHERE id = $1", [org.id, v.website, v.email]);
    await saveCode(d, org.id, state);
    return ownSummary({ ...org, website: v.website, contactEmail: v.email, emailVerified: false }, facts);
  });
}

/** The school types the code from the email. 5 wrong tries or 15 minutes end that code. */
export async function confirmSchoolEmail(d: Deps, user: Me, code: unknown): Promise<IssuerSummary> {
  return withLock(`issuer:${user.orgId}`, async () => {
    const org = await ownIssuer(d, user);
    const facts = await issuerFacts(d, org.tarId);
    if (!org.contactEmail) throw new HttpError(400, "no_code", "Ask for a code first.");
    if (org.emailVerified) return ownSummary(org, facts);
    const r = checkCode(await loadCode(d, org.id), org.contactEmail, code);
    if (r.state) await saveCode(d, org.id, r.state);
    if (!r.ok) throw r.error;
    await d.pool.query("UPDATE orgs SET email_verified_at = now() WHERE id = $1", [org.id]);
    return ownSummary({ ...org, emailVerified: true }, facts);
  });
}

export async function updateIssuerNui(d: Deps, user: Me, nui: string): Promise<IssuerSummary> {
  if (!isNui(nui)) throw new HttpError(400, "invalid_nui", "Enter exactly 9 digits for the NUI.");
  return withLock(`issuer:${user.orgId}`, async () => {
    const org = await ownIssuer(d, user);
    const facts = await issuerFacts(d, org.tarId);
    if (org.nui !== nui) {
      const needsVerification = org.needsVerification || isVerified(facts.status);
      await d.pool.query("UPDATE orgs SET nui = $2, nui_needs_verification = $3 WHERE id = $1", [org.id, nui, needsVerification]);
      return ownSummary({ ...org, nui, needsVerification }, facts);
    }
    return ownSummary(org, facts);
  });
}

export function setIssuerStatus(d: Deps, user: Me, issuerId: string, b: IssuerStatusBody): Promise<IssuerSummary> {
  return writeIssuer(d, user, issuerId, { status: b });
}

export function setIssuerAccreditation(d: Deps, user: Me, issuerId: string, accreditation: Accreditation | null): Promise<IssuerSummary> {
  return writeIssuer(d, user, issuerId, { accreditation });
}

async function writeIssuer(d: Deps, user: Me, issuerId: string, change: IssuerChange): Promise<IssuerSummary> {
  const org = await issuerOrgBy(d.pool, "issuer_id", issuerId);
  if (!org) throw new HttpError(404, "not_found", `No issuer ${issuerId}`);
  return withLock(`issuer:${org.id}`, async () => {
    const current = (await issuerOrgBy(d.pool, "id", org.id))!;
    const facts = await issuerFacts(d, current.tarId);
    const today = new Date().toISOString().slice(0, 10);
    const previous = current.tarId ? facts.data : buildIssuerTar({
      profileTar: d.issuerProfileTar, issuerId, name: current.name.normalize("NFKD").replace(/[^\x20-\x7e]/g, ""),
      accreditationRef: "", status: "pending", effectiveFrom: today, issuedAt: `${today}T00:00:00Z`,
    });
    const next = applyIssuerChange(previous, current.nui, change, current.emailVerified);
    const tarId = current.tarId;
    const w = tarId ? await withLock(tarId, () => d.registry.put(tarId, next)) : await d.registry.post(next);
    if (!tarId) await d.pool.query("UPDATE orgs SET issuer_tar_id = $2 WHERE id = $1", [org.id, w.tarId]);
    if ("status" in change && isVerified(change.status.status) && current.needsVerification) {
      await d.pool.query("UPDATE orgs SET nui_needs_verification = false WHERE id = $1", [org.id]);
      current.needsVerification = false;
    }
    await audit(d.pool, user.id, "status", "accreditation" in change ? `${issuerId}:accreditation` : issuerId);
    return issuerSummary({ ...current, tarId: w.tarId }, { status: next.status as IssuerStatus, data: next, version: w.version });
  });
}

/** No login. Exact bytes per version, straight from our index; the browser re-hashes them against the chain. */
export async function publicRecord(d: Deps, code: string, opts: { audit: boolean }): Promise<PublicRecord> {
  const { rows } = await d.pool.query(
    `SELECT c.tar_id, o.name AS issuer_name FROM certificates c JOIN orgs o ON o.id = c.org_id WHERE c.code = $1`,
    [code],
  );
  const r = rows[0];
  if (!r) throw new HttpError(404, "not_found", `No record for ${code}`);
  const pick = async (tarId: string) =>
    (await d.registry.index.versions(tarId))
      .filter((v) => v.readBackOk && v.blockNumber !== null)
      .map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber as number }));
  const cert = await pick(r.tar_id);
  if (cert.length === 0) throw new HttpError(404, "not_found", `No confirmed record for ${code}`);
  const issuerTar = JSON.parse(cert[0].raw).issuerTar;
  if (typeof issuerTar !== "string") throw new HttpError(502, "read_back_failed", "Certificate has no recorded issuer TAR");
  if (opts.audit) await audit(d.pool, null, "public_verify", code);
  return {
    code,
    chainId: parseTarId(r.tar_id).chainId,
    rpcUrl: d.rpcUrl,
    ...(d.explorerBase ? { explorerBase: d.explorerBase } : {}),
    cert: { tarId: r.tar_id, versions: cert },
    issuer: { tarId: issuerTar, name: r.issuer_name, versions: await pick(issuerTar) },
  };
}
