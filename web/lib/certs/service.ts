// A7: certificates, issuers and the public record, on Postgres + the Registry (real mode).
// Order of every write: Registry (with chain read-back) FIRST, our DB after. A failed read-back
// throws RegistryError (502) and leaves nothing behind that says "issued".
import { createHash } from "node:crypto";
import type { Pool } from "pg";
import type { CertSummary, IssueCertBody, IssuerStatusBody, IssuerSummary, Me, PublicRecord, UpdateCertBody } from "@/lib/api/types";
import { audit } from "@/lib/auth/service";
import { parseTarId } from "@/lib/chain/client";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { findTemplate } from "@/lib/templates/store";
import type { Registry } from "@/lib/registry/client";
import { getOrCreateKey, orgKeyField, signingKey } from "@/lib/keys";
import { orgKeyOf, signTar } from "@/lib/tar/sig";
import { buildCertTar, buildIssuerTar, holderHash, newCode, newSalt, type IssuerStatus } from "./tar";

export class HttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
    this.name = "HttpError";
  }
}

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
const locks = new Map<string, Promise<unknown>>();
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

type IssuerOrg = { id: string; name: string; issuerId: string; tarId: string; colour: string | null };

async function issuerOrgBy(pool: Pool, col: "id" | "issuer_id", value: string): Promise<IssuerOrg | null> {
  const { rows } = await pool.query(
    `SELECT id, name, issuer_id, issuer_tar_id, colour FROM orgs WHERE ${col} = $1 AND kind = 'issuer'`,
    [value],
  );
  const r = rows[0];
  if (!r) return null;
  if (!r.issuer_tar_id) throw new HttpError(409, "issuer_not_registered", `${r.name} has no ISSUER TAR yet: run the seed`);
  return { id: r.id, name: r.name, issuerId: r.issuer_id, tarId: r.issuer_tar_id, colour: r.colour };
}

type IssuerFacts = { status: IssuerStatus; version: number; data: Record<string, unknown> };

/** Latest ISSUER version we wrote (read-back confirmed). */
async function issuerFacts(d: Deps, tarId: string): Promise<IssuerFacts> {
  const v = (await d.registry.index.versions(tarId)).filter((x) => x.readBackOk).at(-1);
  if (!v) throw new HttpError(409, "issuer_not_registered", `No confirmed version of ${tarId} in our index: run the seed`);
  const data = JSON.parse(v.raw) as Record<string, unknown>;
  return { status: data.status as IssuerStatus, version: v.n, data };
}

/**
 * The school's signing key, published in its ISSUER TAR before first use: if the latest confirmed ISSUER
 * version does not carry the current public key, a new ISSUER version (same status) is written first.
 * So the verify page always finds the key in the ISSUER version in force at the certificate's block.
 */
async function issuerSigner(d: Deps, org: IssuerOrg): Promise<{ key: CryptoKey; keyVersion: number }> {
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
  if (!originalPdf) return registerCertificate(d, user, b);
  const digest = sha256Bytes(originalPdf);
  return withLock(`upload:${user.orgId}:${digest}`, async () => {
    const match = await d.pool.query<{ code: string }>(
      `SELECT c.code FROM certificates c JOIN tar_versions v ON c.tar_id = v.tar_id
       WHERE c.org_id = $1 AND v.read_back_ok AND v.raw::jsonb->>'pdfSha256' = $2 LIMIT 1`,
      [user.orgId, digest],
    );
    if (match.rows[0]) throw new HttpError(409, "already_registered", `Your school already registered this PDF as ${match.rows[0].code}.`);
    return registerCertificate(d, user, b, originalPdf);
  });
}

async function registerCertificate(d: Deps, user: Me, b: IssueCertBody, originalPdf?: Uint8Array): Promise<CertSummary> {
  const template = b.templateId === undefined ? null : await findTemplate(d.pool, user.orgId, b.templateId);
  if (b.templateId !== undefined && !template) throw new HttpError(404, "template_missing", "This design is unavailable.");
  const org = await issuerOrgBy(d.pool, "id", user.orgId);
  if (!org) throw new HttpError(403, "forbidden", "Your organisation is not an issuer");
  const facts = await issuerFacts(d, org.tarId);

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
  const warning = facts.status !== "accredited" ? `${org.name} is ${facts.status}; verify will say not_accredited_on_day.` : undefined;
  return summary(d, { ...rows[0], expires_on: b.expiresOn }, warning);
}

export async function updateCert(d: Deps, user: Me, rawCode: string, b: UpdateCertBody, replacement?: Uint8Array): Promise<CertSummary> {
  const code = rawCode;
  const found = await d.pool.query(`SELECT ${CERT_COLS} FROM certificates WHERE code = $1 AND org_id = $2`, [code, user.orgId]);
  if (!found.rows[0]) throw new HttpError(404, "not_found", `No certificate ${code} in your organisation`);
  const org = (await issuerOrgBy(d.pool, "id", user.orgId))!;

  return withLock(found.rows[0].tar_id, async () => {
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
      const facts = await issuerFacts(d, org.tarId);
      pdf = replacement ?? await renderCertificatePdf({
        code, holderName: cur.holder_name, programme: cur.programme, grade, issuedOn: cur.issued_on, issuerName: org.name,
        expiresOn,
        verifyUrl: `${d.verifyBase.replace(/\/+$/, "")}/v/${code}`, accreditationRef: String(facts.data.accreditationRef ?? ""), colour: org.colour ?? undefined,
      }, template);
      next = { ...prev, status: "active", supersedes: last.n, reason: b.reason, pdfSha256: sha256Bytes(pdf) };
    }
    const signer = await issuerSigner(d, org);
    const w = await d.registry.put(cur.tar_id, await signTar(next, signer.key, signer.keyVersion));
    const status = b.action === "revoke" ? "revoked" : "active";
    const { rows } = await d.pool.query(
      `UPDATE certificates SET latest_version = $2, status = $3, grade = $4, pdf = COALESCE($5, pdf) WHERE code = $1 RETURNING ${CERT_COLS}`,
      [code, w.version, status, grade, pdf ? Buffer.from(pdf) : null],
    );
    await audit(d.pool, user.id, b.action, code);
    return summary(d, { ...rows[0], expires_on: expiresOn });
  });
}

export async function certPdf(d: Deps, user: Me, code: string): Promise<Buffer> {
  const { rows } = await d.pool.query("SELECT pdf FROM certificates WHERE code = $1 AND org_id = $2", [code, user.orgId]);
  if (!rows[0]) throw new HttpError(404, "not_found", `No certificate ${code} in your organisation`);
  if (!rows[0].pdf) throw new HttpError(404, "not_found", `No PDF stored for ${code}`);
  return rows[0].pdf as Buffer;
}

export async function listIssuers(d: Deps): Promise<IssuerSummary[]> {
  const { rows } = await d.pool.query("SELECT id FROM orgs WHERE kind = 'issuer' AND issuer_tar_id IS NOT NULL ORDER BY issuer_id");
  const out: IssuerSummary[] = [];
  for (const r of rows) {
    const org = (await issuerOrgBy(d.pool, "id", r.id))!;
    const f = await issuerFacts(d, org.tarId);
    out.push({ issuerId: org.issuerId, tarId: org.tarId, name: org.name, status: f.status, version: f.version });
  }
  return out;
}

export async function setIssuerStatus(d: Deps, user: Me, issuerId: string, b: IssuerStatusBody & { reason?: string }): Promise<IssuerSummary> {
  const org = await issuerOrgBy(d.pool, "issuer_id", issuerId);
  if (!org) throw new HttpError(404, "not_found", `No issuer ${issuerId}`);
  return withLock(org.tarId, async () => {
    const f = await issuerFacts(d, org.tarId);
    const next = buildIssuerTar({
      profileTar: String(f.data["@context"] ?? d.issuerProfileTar),
      issuerId: org.issuerId,
      name: org.name,
      accreditationRef: b.accreditationRef,
      status: b.status,
      effectiveFrom: b.effectiveFrom,
      issuedAt: String((f.data.organization_key as { issued?: string } | undefined)?.issued ?? "1970-01-01T00:00:00Z"),
      reason: b.reason,
      orgKey: orgKeyOf(f.data) ?? undefined, // a status change keeps the published key
    });
    const w = await d.registry.put(org.tarId, next);
    await audit(d.pool, user.id, "status", issuerId);
    return { issuerId: org.issuerId, tarId: org.tarId, name: org.name, status: b.status, version: w.version };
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
