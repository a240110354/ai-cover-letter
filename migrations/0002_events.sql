-- shipsite_events: first-party analytics events.
-- Written by the measurement kit (components/SiteEvents.tsx via
-- lib/shipsite-events.ts, POST /api/_site/events) and by server-side
-- settlement records (backend/trial-task.mjs). Aggregate-mode rows carry
-- sid = '' and no per-visit identifiers in props.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  props TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_shipsite_events_name_time
  ON shipsite_events (name, occurred_at);
