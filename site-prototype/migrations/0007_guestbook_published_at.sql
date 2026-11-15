-- Historical publication times are unknown. Do not backfill from created_at.
-- Rejection retains the last recorded time; re-publication replaces it.
ALTER TABLE guestbook_posts ADD COLUMN published_at TEXT;
