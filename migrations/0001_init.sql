-- AI Cover Letter site data (project prj_76b4477e-30e).
-- shipsite_auth_* and shipsite_sessions are created by lib/shipsite-auth.mjs
-- (ensureTables) and are intentionally not repeated here.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  page TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_created ON shipsite_contact_messages (created_at);
CREATE INDEX IF NOT EXISTS idx_contact_ip ON shipsite_contact_messages (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS shipsite_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  display_name TEXT,
  created_at TEXT NOT NULL,
  last_seen_at TEXT
);

CREATE TABLE IF NOT EXISTS shipsite_orders (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  mode TEXT NOT NULL,
  user_id TEXT,
  guest_session TEXT,
  tier TEXT NOT NULL,
  period TEXT,
  amount_usd REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  provider_order_id TEXT,
  provider_session_id TEXT,
  merchant_reference TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  project TEXT NOT NULL,
  store_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_plans (
  plan_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  period TEXT,
  cloud_letters_per_period INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS shipsite_usage_counters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  UNIQUE (user_id, plan_id, period_start)
);

CREATE TABLE IF NOT EXISTS shipsite_cloud_letters (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  job_id TEXT,
  letter TEXT NOT NULL,
  model TEXT,
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_entitlements (
  user_id TEXT PRIMARY KEY,
  plan_id TEXT NOT NULL DEFAULT 'free',
  pack_letters_remaining INTEGER NOT NULL DEFAULT 0,
  period_start TEXT,
  period_end TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_webhook_events (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  provider_order_id TEXT NOT NULL,
  received_at TEXT NOT NULL
);

INSERT OR REPLACE INTO shipsite_plans (plan_id, tier, period, cloud_letters_per_period, active) VALUES
  ('free', 'free', NULL, 0, 1),
  ('pro', 'pro', 'monthly', 60, 1),
  ('pro-annual', 'pro', 'annual', 60, 1),
  ('pack10', 'pack', 'one_time', 10, 1);
