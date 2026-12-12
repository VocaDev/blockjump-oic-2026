-- A school can hold its own signing key: only the public key reaches the server. Idempotent: safe on any volume.
-- The app also runs this itself on first use (web/lib/keys), so an existing volume works without a manual step.
ALTER TABLE issuer_keys ADD COLUMN IF NOT EXISTS custody text NOT NULL DEFAULT 'platform';
ALTER TABLE issuer_keys ALTER COLUMN private_enc DROP NOT NULL;
DO $$ BEGIN
  ALTER TABLE issuer_keys ADD CONSTRAINT issuer_keys_custody_check
    CHECK ((custody = 'platform' AND private_enc IS NOT NULL) OR (custody = 'school' AND private_enc IS NULL));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
