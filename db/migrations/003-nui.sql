ALTER TABLE orgs ADD COLUMN IF NOT EXISTS nui text,
  ADD COLUMN IF NOT EXISTS nui_needs_verification boolean NOT NULL DEFAULT false;
