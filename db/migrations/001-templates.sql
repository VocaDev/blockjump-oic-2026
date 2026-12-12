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
