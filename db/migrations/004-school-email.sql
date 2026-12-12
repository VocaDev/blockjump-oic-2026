-- School email verification: the school's website, a contact email on that website's domain, and when the
-- email was proved with a code. The code itself is kept only as a salted SHA-256 hash (state jsonb).
ALTER TABLE orgs ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
CREATE TABLE IF NOT EXISTS school_email_codes (
  org_id text PRIMARY KEY REFERENCES orgs (id) ON DELETE CASCADE,
  state  jsonb NOT NULL
);
