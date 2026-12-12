// School signing keys (PoC custody). One ECDSA P-256 key pair per issuer org, made on first need.
// The private key is stored AES-256-GCM-encrypted under URA_KEY_ENCRYPTION_KEY and only ever
// decrypted here to sign. It is never returned by an API, never logged, never put in a TAR.
// A production school would hold its own key (browser/HSM); see README "School signing keys".
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import { generateKeyPair, importPrivateKey, SIG_ALG, type OrgKey } from "@/lib/tar/sig";

/** Demo only: docker-compose.yml passes the same value. Production MUST set its own URA_KEY_ENCRYPTION_KEY. */
export const DEMO_KEY_ENCRYPTION_KEY = "ura-demo-only-key-encryption-key-set-your-own-in-production";

let warned = false;
function kek(): Buffer {
  let v = process.env.URA_KEY_ENCRYPTION_KEY;
  if (!v) {
    if (process.env.NODE_ENV === "production") throw new Error("URA_KEY_ENCRYPTION_KEY is not set: school signing keys are unavailable");
    v = DEMO_KEY_ENCRYPTION_KEY;
  }
  if (v.length < 32) throw new Error("URA_KEY_ENCRYPTION_KEY must be at least 32 characters");
  if (v === DEMO_KEY_ENCRYPTION_KEY && process.env.NODE_ENV === "production" && !warned) {
    warned = true;
    console.warn("URA_KEY_ENCRYPTION_KEY is the public demo default: fine for docker compose, never for a real deployment");
  }
  return createHash("sha256").update(v, "utf8").digest();
}

export function encryptPrivate(pkcs8B64: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", kek(), iv);
  const ct = Buffer.concat([c.update(pkcs8B64, "utf8"), c.final()]);
  return "v1:" + Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64");
}

export function decryptPrivate(enc: string): string {
  if (!enc.startsWith("v1:")) throw new Error("unknown key encryption format");
  const b = Buffer.from(enc.slice(3), "base64");
  const d = createDecipheriv("aes-256-gcm", kek(), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}

const ready = new WeakSet<Pool>();
/** Same DDL as db/init.sql and db/migrations/002-issuer-keys.sql, so an older volume works without a manual step. */
export async function ensureKeyTable(pool: Pool): Promise<void> {
  if (ready.has(pool)) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS issuer_keys (
    org_id      text NOT NULL REFERENCES orgs (id),
    key_version integer NOT NULL CHECK (key_version >= 1),
    public_spki text NOT NULL,
    private_enc text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (org_id, key_version))`);
  ready.add(pool);
}

export type IssuerKey = { keyVersion: number; publicSpki: string; createdAt: string };

const isoSeconds = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "Z");

/** The org's latest key (public part only), or null. */
export async function currentKey(pool: Pool, orgId: string): Promise<IssuerKey | null> {
  await ensureKeyTable(pool);
  const { rows } = await pool.query(
    "SELECT key_version, public_spki, created_at FROM issuer_keys WHERE org_id = $1 ORDER BY key_version DESC LIMIT 1", [orgId],
  );
  const r = rows[0];
  return r ? { keyVersion: r.key_version, publicSpki: r.public_spki, createdAt: isoSeconds(new Date(r.created_at)) } : null;
}

/** Latest key; makes version 1 on first need (two racing callers end up with the same row). */
export async function getOrCreateKey(pool: Pool, orgId: string): Promise<IssuerKey> {
  const have = await currentKey(pool, orgId);
  if (have) return have;
  const kp = await generateKeyPair();
  await pool.query(
    "INSERT INTO issuer_keys (org_id, key_version, public_spki, private_enc) VALUES ($1, 1, $2, $3) ON CONFLICT DO NOTHING",
    [orgId, kp.publicSpki, encryptPrivate(kp.privatePkcs8)],
  );
  return (await currentKey(pool, orgId))!;
}

/** Non-extractable signing key for one key version. */
export async function signingKey(pool: Pool, orgId: string, keyVersion: number): Promise<CryptoKey> {
  await ensureKeyTable(pool);
  const { rows } = await pool.query("SELECT private_enc FROM issuer_keys WHERE org_id = $1 AND key_version = $2", [orgId, keyVersion]);
  if (!rows[0]) throw new Error(`no signing key v${keyVersion} for this school`);
  return importPrivateKey(decryptPrivate(rows[0].private_enc));
}

/** `organization_key` for the ISSUER TAR. `issued` keeps the issuer's fixed identity time. */
export const orgKeyField = (k: IssuerKey, issued: string): OrgKey => ({
  alg: SIG_ALG, public_key: k.publicSpki, keyVersion: k.keyVersion, keyCreatedAt: k.createdAt, issued,
});
