-- "Checked by employers": counts only (no IP, no user agent). Idempotent; the app also runs it on first use.
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS checked_count integer NOT NULL DEFAULT 0;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS last_checked_at timestamptz;
