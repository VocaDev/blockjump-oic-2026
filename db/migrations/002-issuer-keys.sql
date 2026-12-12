-- School signing keys (one ECDSA P-256 pair per issuer org, made on first need). Idempotent: safe on any volume.
-- private_enc = AES-256-GCM(PKCS8) under URA_KEY_ENCRYPTION_KEY; it never leaves the server and never goes on chain.
-- The app also runs this statement itself on first use (web/lib/keys), so an existing volume works without a manual step.
CREATE TABLE IF NOT EXISTS issuer_keys (
  org_id      text NOT NULL REFERENCES orgs (id),
  key_version integer NOT NULL CHECK (key_version >= 1),
  public_spki text NOT NULL,
  private_enc text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, key_version)
);
