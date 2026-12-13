-- Diplomark database (plan §3). Runs once on an empty Postgres volume (mounted into
-- /docker-entrypoint-initdb.d by docker-compose.yml). Demo data only: no real people.

CREATE TABLE orgs (
  id            text PRIMARY KEY,
  kind          text NOT NULL CHECK (kind IN ('issuer', 'employer', 'accreditor')),
  name          text NOT NULL,
  issuer_id     text UNIQUE,            -- 'ISS-A', only for issuers
  issuer_tar_id text,                   -- the ISSUER TAR in the Registry
  logo_url      text,
  colour        text,
  nui           text,
  nui_needs_verification boolean NOT NULL DEFAULT false,
  website       text,                   -- https origin of the school's own site (005)
  contact_email text,                   -- must be on the website's domain; never shown publicly
  email_verified_at timestamptz         -- set when the school typed the code mailed to contact_email
);

CREATE TABLE school_email_codes (       -- one open code per school: salted SHA-256 hash only (005)
  org_id text PRIMARY KEY REFERENCES orgs (id) ON DELETE CASCADE,
  state  jsonb NOT NULL
);

CREATE TABLE users (
  id         text PRIMARY KEY,
  org_id     text NOT NULL REFERENCES orgs (id),
  email      text NOT NULL UNIQUE,
  pass_hash  text NOT NULL,             -- scrypt, see web/lib/auth (A6)
  role       text NOT NULL CHECK (role IN ('accreditor', 'issuer_admin', 'issuer_staff', 'verifier')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token      text PRIMARY KEY,
  user_id    text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE certificates (
  code           text PRIMARY KEY,      -- URA-XXXX-XXXX
  org_id         text NOT NULL REFERENCES orgs (id),
  tar_id         text NOT NULL UNIQUE,
  holder_name    text NOT NULL,         -- never on chain; kept for the bulk name match
  holder_dob     text NOT NULL,
  salt           text NOT NULL,         -- 16 random bytes, hex; holderHash = SHA-256(salt|name|dob)
  programme      text NOT NULL,
  grade          text,                  -- never on chain, not even hashed
  issued_on      date NOT NULL,
  latest_version integer NOT NULL DEFAULT 1,
  status         text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  pdf            bytea
);

-- Our own index of every TAR version we wrote (the Registry's `find` is substring-only).
CREATE TABLE tar_versions (
  tar_id        text NOT NULL,
  n             integer NOT NULL CHECK (n >= 1),   -- Registry numbering; chain index = n - 1
  raw           text NOT NULL,                     -- the exact bytes we sent, as text
  sha256        text NOT NULL,                     -- hex, no 0x
  block_number  bigint,
  read_back_ok  boolean NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tar_id, n)
);

CREATE TABLE saved_checks (
  id         text PRIMARY KEY,
  user_id    text NOT NULL REFERENCES users (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  input_csv  text NOT NULL,
  rows       jsonb NOT NULL
);

CREATE TABLE audit_log (
  id      bigserial PRIMARY KEY,
  at      timestamptz NOT NULL DEFAULT now(),
  user_id text REFERENCES users (id),
  action  text NOT NULL CHECK (action IN ('login', 'issue', 'revoke', 'correct', 'status', 'bulk_check', 'public_verify')),
  target  text NOT NULL
);

-- Seed resume markers and the profile TAR ids (web/lib/seed).
CREATE TABLE IF NOT EXISTS settings (
  key   text PRIMARY KEY,
  value text NOT NULL
);

CREATE INDEX certificates_org_idx ON certificates (org_id);
CREATE INDEX audit_log_at_idx ON audit_log (at DESC);

-- A template revision stays available to certificates issued with it after an edit or archive.
CREATE TABLE IF NOT EXISTS certificate_templates (
  id text PRIMARY KEY,
  org_id text NOT NULL REFERENCES orgs (id),
  name text NOT NULL,
  background bytea NOT NULL,
  layout jsonb NOT NULL,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS certificate_templates_org_idx ON certificate_templates (org_id, created_at DESC);
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS template_id text REFERENCES certificate_templates (id);

-- School signing keys (ECDSA P-256), one row per key version. Idempotent: safe on any volume.
-- custody 'platform' (pilot): private_enc = AES-256-GCM(PKCS8) under URA_KEY_ENCRYPTION_KEY; it never leaves the server and never goes on chain.
-- custody 'school': the private key was made non-extractable in the school's browser; only the public key is here, and the
-- CHECK makes a stored private key for such a row impossible. The app also runs this DDL itself (web/lib/keys).
CREATE TABLE IF NOT EXISTS issuer_keys (
  org_id      text NOT NULL REFERENCES orgs (id),
  key_version integer NOT NULL CHECK (key_version >= 1),
  public_spki text NOT NULL,
  private_enc text,
  custody     text NOT NULL DEFAULT 'platform',
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, key_version),
  CONSTRAINT issuer_keys_custody_check CHECK ((custody = 'platform' AND private_enc IS NOT NULL) OR (custody = 'school' AND private_enc IS NULL))
);
