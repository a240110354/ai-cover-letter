// AI Cover Letter site API routes (backend/site-routes.mjs).
//
// Contract: .shipsite/plan/backend-contract.md. Mounted in worker.mjs after the
// platform's auth and relay mounts and before the static asset fallback, so
// /api/* never falls through to a page. Every answer is JSON carrying the same
// security headers the static pipeline sets; on a preview every answer also
// carries X-Robots-Tag: noindex.
//
// Honest degradation: the site's D1 database and the owner's payment/model
// credentials are not connected in this build (the owner's Cloudflare account
// is at its D1 quota and the live keys are deferred). Every route answers with
// its contract error instead of pretending success; each turns itself on when
// the binding or key arrives — no code change needed, only wrangler config.

import { unifiedBrokerConfig } from "../lib/shipsite-auth.mjs";
import { recordTrialTask } from "./trial-task.mjs";
import siteConfig from "../lib/site-config.json";

const SESSION_COOKIE = "shipsite_session";

function baseHeaders(env) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Strict-Transport-Security": "max-age=15552000; includeSubDomains",
  };
  if (env.SHIPSITE_ENVIRONMENT !== "production") headers["X-Robots-Tag"] = "noindex, nofollow";
  return headers;
}

function json(env, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...baseHeaders(env), ...extraHeaders },
  });
}

function empty(env, status, extraHeaders = {}) {
  return new Response(null, { status, headers: { ...baseHeaders(env), ...extraHeaders } });
}

function storageUnavailable(env) {
  return json(
    env,
    {
      error: "storage_unavailable",
      detail: "The site's database is not connected yet, so this action cannot be stored. Nothing was written.",
    },
    503,
  );
}

function paymentNotConnected(env, detail) {
  return json(env, { error: "payment_not_connected", detail }, 503);
}

function overLimit(env, detail) {
  return json(env, { error: "over_limit", upgrade: "/pricing/", detail }, 402);
}

// Measurement gate: analytics stay aggregate-only and switch on only when the
// owner has connected an id (analyticsTags in lib/site-config.json, kept
// current by the platform). "none" turns everything off.
const ANALYTICS_ON = (() => {
  const privacy = siteConfig?.runtimePrivacy?.analytics;
  if (privacy === "none") return false;
  const tags = siteConfig?.analyticsTags ?? {};
  return Object.values(tags).some(Boolean);
})();

// Final settlement of a cloud-generation task (never the browser handler):
// verified server facts only, once per terminal task including failures.
async function settleTrialTask(env, ctx, request, jobId, outcome) {
  if (!env.DB) return false;
  const probe = /[?&](probe|test|sample)=/.test(request.url);
  const task = {
    analyticsAllowed: ANALYTICS_ON,
    production: env.SHIPSITE_ENVIRONMENT === "production",
    realVisitor: !probe,
    probe,
    projectId: env.SHIPSITE_PROJECT_ID ?? null,
    jobId,
    outcome,
    access: "paid",
    allowance: null,
    hit: null,
    costMicros: null,
    coveredFrom: null,
    completedAt: new Date().toISOString(),
  };
  if (ctx?.waitUntil) {
    ctx.waitUntil(recordTrialTask(env.DB, task));
    return true;
  }
  return recordTrialTask(env.DB, task);
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// --- session (best effort; the Google bridge owns the real flow) -----------
function sessionToken(request) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return rest.join("=");
  }
  return null;
}

async function resolveSession(request, env) {
  const db = env.DB;
  const token = sessionToken(request);
  if (!db || !token) return null;
  try {
    const row = await db
      .prepare("SELECT * FROM shipsite_sessions WHERE id = ?1 AND expires_at > ?2")
      .bind(token, Math.floor(Date.now() / 1000))
      .first();
    if (!row) return null;
    const userId = row.user_id ?? row.identity_id ?? null;
    if (!userId) return null;
    const entitlement = await db
      .prepare("SELECT plan_id, pack_letters_remaining, period_start, period_end FROM shipsite_entitlements WHERE user_id = ?1")
      .bind(String(userId))
      .first();
    return {
      userId: String(userId),
      planId: entitlement?.plan_id ?? "free",
      entitlement: entitlement ?? null,
    };
  } catch {
    return null;
  }
}

// --- the site's pricing facts, one entry per tier (mirrors content/pricing.json) ---
function plansCatalog() {
  return [
    { id: "free", label: "Free", priceUSD: 0, period: null, cloudLettersPerPeriod: 0, lettersSavedPerPosting: false },
    { id: "pro", label: "Pro", priceUSD: 9, period: "monthly", cloudLettersPerPeriod: 60, lettersSavedPerPosting: true, guaranteeDays: 14 },
    {
      id: "pro-annual",
      label: "Pro, billed yearly",
      priceUSD: 90,
      period: "annual",
      pricePerMonthUSD: 7.5,
      cloudLettersPerPeriod: 60,
      lettersSavedPerPosting: true,
      guaranteeDays: 14,
    },
    { id: "pack10", label: "10 Cloud Letters", priceUSD: 7, period: "one_time", cloudLettersTotal: 10, neverExpire: true },
  ];
}

const PRODUCT_ENV = {
  pro: "WAFFO_PRODUCT_PRO",
  "pro-annual": "WAFFO_PRODUCT_PRO_ANNUAL",
  pack10: "WAFFO_PRODUCT_PACK10",
};

// The billing window for the usage counter: the calendar month anchored at the
// subscription's start, so the 60 letters reset on the buyer's own day.
function billingWindow(periodStartIso, nowMs) {
  const start = periodStartIso ? new Date(periodStartIso) : new Date(nowMs);
  const anchor = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1);
  const now = new Date(nowMs);
  const thisMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const months = Math.max(0, Math.round((thisMonth - anchor) / (30.44 * 24 * 3600 * 1000)));
  const windowStart = new Date(anchor);
  windowStart.setUTCMonth(windowStart.getUTCMonth() + months);
  const windowEnd = new Date(windowStart);
  windowEnd.setUTCMonth(windowEnd.getUTCMonth() + 1);
  return { start: windowStart.toISOString().slice(0, 10), end: windowEnd.toISOString().slice(0, 10) };
}

// --- Waffo webhook signature (t=…,v1=… HMAC-SHA256 over "{t}.{rawBody}") ---
async function verifyWaffoSignature(header, rawBody, key) {
  const parts = Object.fromEntries(
    header.split(",").map((piece) => piece.trim().split("=").map((side, index) => (index === 0 ? side.trim() : side.trim()))).filter((pair) => pair.length === 2),
  );
  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > 600) return false;
  const expected = await hmacHex(`${timestamp}.${rawBody}`, key);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let index = 0; index < expected.length; index++) diff |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return diff === 0;
}

async function hmacHex(payload, key) {
  const cryptoKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(payload));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// --- webhook grant (idempotent, project-checked) ---
async function grantWebhookEvent(env, event) {
  const kind = String(event?.type ?? "");
  const order = event?.data?.order ?? event?.order ?? {};
  const providerOrderId = String(order.id ?? event?.order_id ?? "");
  const projectId = String(order.metadata?.shipsite_project_id ?? event?.metadata?.shipsite_project_id ?? "");
  if (!kind || !providerOrderId) return json(env, { received: true }); // unrelated notification, no side effects
  if (projectId && projectId !== env.SHIPSITE_PROJECT_ID) return json(env, { received: true }); // another site's order
  const dedupeKey = `${env.SHIPSITE_PROJECT_ID}:${providerOrderId}:${kind}`;
  const inserted = await env.DB.prepare("INSERT OR IGNORE INTO shipsite_webhook_events (id, kind, provider_order_id, received_at) VALUES (?1, ?2, ?3, ?4)")
    .bind(dedupeKey, kind, providerOrderId, new Date().toISOString())
    .run();
  if (!inserted.meta.changes) return json(env, { received: true, duplicate: true });
  if (!/paid|completed|succeeded/i.test(kind)) return json(env, { received: true });
  const record = await env.DB.prepare("SELECT * FROM shipsite_orders WHERE provider_order_id = ?1 AND project = ?2")
    .bind(providerOrderId, env.SHIPSITE_PROJECT_ID)
    .first();
  if (!record || record.status === "paid") return json(env, { received: true });
  const paidCents = Math.round(Number(order.amount ?? event?.amount_usd * 100 ?? 0));
  if (Math.round(record.amount_usd * 100) !== paidCents) {
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'mismatched', updated_at = ?2 WHERE id = ?1")
      .bind(record.id, new Date().toISOString())
      .run();
    return json(env, { received: true, mismatch: true });
  }
  await env.DB.batch([
    env.DB.prepare("UPDATE shipsite_orders SET status = 'paid', updated_at = ?2 WHERE id = ?1").bind(record.id, new Date().toISOString()),
    env.DB.prepare(
      "INSERT INTO shipsite_entitlements (user_id, plan_id, pack_letters_remaining, period_start, period_end, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) " +
        "ON CONFLICT(user_id) DO UPDATE SET plan_id = excluded.plan_id, pack_letters_remaining = excluded.pack_letters_remaining, " +
        "period_start = excluded.period_start, period_end = excluded.period_end, updated_at = excluded.updated_at",
    ).bind(
      record.user_id,
      record.tier,
      record.tier === "pack10" ? 10 : 0,
      record.tier === "pack10" ? null : new Date().toISOString().slice(0, 10),
      record.tier === "pack10" ? null : billingWindow(new Date().toISOString(), Date.now()).end,
      new Date().toISOString(),
    ),
  ]);
  return json(env, { received: true, granted: record.tier });
}

// --- deterministic fact-map fallback for cloud letters ----------------------
function fallbackFactMap(resume, letter) {
  const resumeFacts = resume.match(/[A-Z][A-Za-z.&'-]+|\d+(?:[.,]\d+)?%?/g) ?? [];
  const sentences = letter.split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 12);
  return sentences.map((sentence) => {
    const hay = sentence.toLowerCase();
    const hits = resumeFacts.filter((fact) => hay.includes(fact.toLowerCase()));
    return { sentence, source: hits.length ? `Your resume: ${hits.join(", ")}` : "This letter's framing of your fit for the role." };
  });
}

export async function handleSiteRoutes(request, env, ctx = null) {
  let pathname = "/";
  let url;
  try {
    url = new URL(request.url);
    pathname = url.pathname.replace(/\/+$/, "") || "/";
  } catch {
    return null;
  }
  if (!pathname.startsWith("/api/")) return null;
  const method = request.method;

  try {
    // --- auth fallbacks while the Google bridge is unbound (the kit answers
    // these itself once SHIPSITE_SIGN_IN_* secrets bind) ---
    if (!unifiedBrokerConfig(env)) {
      if (pathname === "/api/auth/config" && method === "GET") return json(env, { methods: [] });
      if (pathname === "/api/auth/me" && method === "GET") return json(env, { signedIn: false, user: null });
      if (pathname === "/api/auth/logout" && (method === "POST" || method === "GET")) {
        const clear = `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
        return method === "GET" ? empty(env, 204, { "Set-Cookie": clear }) : json(env, { status: 204 }, 200, { "Set-Cookie": clear });
      }
      if (pathname.startsWith("/api/auth/")) {
        return json(env, { error: "auth_bridge_unbound", detail: "Sign-in is not connected for this site yet." }, 503);
      }
    }

    // --- payments -----------------------------------------------------------
    if (pathname === "/api/pay/status" && method === "GET") {
      const preview = env.SHIPSITE_ENVIRONMENT !== "production";
      const key = preview ? env.PAYMENT_TEST_PRIVATE_KEY : env.PAYMENT_PRIVATE_KEY;
      return json(env, {
        keysBound: Boolean(key),
        mode: key ? (preview ? "test" : "live") : "setup",
        ready: Boolean(key),
        project: env.SHIPSITE_PROJECT_ID ?? null,
        products: [],
      });
    }

    if (pathname === "/api/pay/plan" && method === "GET") {
      const session = await resolveSession(request, env);
      const plan = plansCatalog().find((entry) => entry.id === (session?.planId ?? "free")) ?? plansCatalog()[0];
      const limits =
        plan.id === "pack10"
          ? { cloud_letters_per_period: 0, cloud_letters_remaining_pack: session?.entitlement?.pack_letters_remaining ?? 0 }
          : { cloud_letters_per_period: plan.cloudLettersPerPeriod };
      let remaining = 0;
      if (session && env.DB && plan.id === "pack10") {
        remaining = session.entitlement?.pack_letters_remaining ?? 0;
      } else if (session && env.DB) {
        const window = billingWindow(session.entitlement?.period_start ?? null, Date.now());
        const used = await env.DB
          .prepare("SELECT used FROM shipsite_usage_counters WHERE user_id = ?1 AND plan_id = ?2 AND period_start = ?3")
          .bind(session.userId, plan.id, window.start)
          .first();
        remaining = Math.max(0, (plan.cloudLettersPerPeriod ?? 0) - (used?.used ?? 0));
      }
      return json(env, { tier: plan.id, limits, remaining, plans: plansCatalog() });
    }

    if (pathname === "/api/pay/checkout" && method === "GET") {
      const planId = url.searchParams.get("plan") ?? "";
      const catalog = plansCatalog().filter((entry) => entry.id !== "free");
      if (!catalog.some((entry) => entry.id === planId)) {
        return json(env, { error: "unknown_plan", detail: `No paid plan called "${planId}". Paid plans: ${catalog.map((entry) => entry.id).join(", ")}.` }, 400);
      }
      const session = await resolveSession(request, env);
      if (!session && !unifiedBrokerConfig(env)) {
        return paymentNotConnected(env, "Sign-in is not connected for this site yet, so no buyer can be checked out.");
      }
      if (!session) {
        return json(env, { error: "sign_in_required", detail: "Sign in before checkout." }, 401, { Location: "/api/auth/google/start" });
      }
      const preview = env.SHIPSITE_ENVIRONMENT !== "production";
      const merchantId = preview ? env.PAYMENT_TEST_MERCHANT_ID : env.PAYMENT_MERCHANT_ID;
      const privateKey = preview ? env.PAYMENT_TEST_PRIVATE_KEY : env.PAYMENT_PRIVATE_KEY;
      const productId = env[PRODUCT_ENV[planId]];
      if (!merchantId || !privateKey || !productId || !env.WAFFO_STORE_ID) {
        return paymentNotConnected(env, "The store or products for this plan are not registered yet, so checkout cannot start.");
      }
      // Go-live step (needs @waffo/pancake-ts + registered products): persist
      // the opaque order row first, create the Waffo hosted checkout with the
      // merchant reference, redirect. Until then, say so instead of faking it.
      if (!env.DB) return storageUnavailable(env);
      return paymentNotConnected(env, "Checkout is not wired to the store yet; no order was created and nothing was charged.");
    }

    if (pathname === "/api/pay/return" && method === "GET") {
      return paymentNotConnected(env, "No checkout has run for this site yet, so there is no payment to return to.");
    }

    if (pathname === "/api/pay/portal" && method === "GET") {
      const session = await resolveSession(request, env);
      if (!session) return json(env, { error: "sign_in_required", detail: "Sign in to manage billing." }, 401);
      return paymentNotConnected(env, "Billing management is not connected for this site yet.");
    }

    if (pathname === "/api/pay/webhook" && method === "POST") {
      const preview = env.SHIPSITE_ENVIRONMENT !== "production";
      const key = preview ? env.PAYMENT_TEST_PRIVATE_KEY : env.PAYMENT_PRIVATE_KEY;
      if (!key) return paymentNotConnected(env, "No payment credentials are bound, so webhook events cannot be verified.");
      const raw = await request.text();
      const verified = await verifyWaffoSignature(request.headers.get("X-Waffo-Signature") || "", raw, key);
      if (!verified) {
        return json(env, { error: "bad_signature", detail: "The webhook signature did not verify; nothing was read or written." }, 400);
      }
      if (!env.DB) return json(env, { received: true, note: "verified_but_storage_unavailable" });
      let event;
      try {
        event = JSON.parse(raw);
      } catch {
        return json(env, { received: true });
      }
      return await grantWebhookEvent(env, event);
    }

    // --- analytics events (the measurement kit) --------------------------------
    // The kit posts one event at a time: {name, path, props, sid}. Aggregate
    // rows (no sid) keep no per-visit identifiers. A malformed event is
    // accepted quietly; only a working insert is worth a stored row.
    if (pathname === "/api/_site/events" && method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json(env, { ok: true, received: true, note: "unreadable_body" });
      }
      const name = typeof body?.name === "string" ? body.name.slice(0, 80) : "";
      if (!name) return json(env, { ok: true, received: true, note: "no_event_name" });
      // Server-only events (owner-accounts.md): the Worker records payment and
      // trial-task events itself; a browser claim of them is refused with 400
      // and stores nothing — a payment the page reported is no payment.
      const reserved =
        name === "checkout_started" ||
        name === "purchase" ||
        name === "refund" ||
        name === "trial_task" ||
        name.startsWith("evs_");
      if (reserved) {
        return json(env, { error: "reserved_event_name", detail: "This event is recorded by the server only." }, 400);
      }
      const path = typeof body?.path === "string" && body.path.length <= 200 ? body.path : "/";
      const sid =
        typeof body?.sid === "string" && /^[0-9a-f]{8,64}$/.test(body.sid) ? body.sid : "";
      const raw = body?.props;
      const props = {};
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        for (const [key, value] of Object.entries(raw).slice(0, 60)) {
          if (!/^[A-Za-z0-9_.-]{1,64}$/.test(key)) continue;
          if (value === null || value === undefined) continue;
          if (typeof value === "string") props[key] = value.slice(0, 300);
          else if (typeof value === "number" && Number.isFinite(value)) props[key] = value;
          else if (typeof value === "boolean") props[key] = value;
        }
      }
      if (!sid) {
        // Aggregate mode: no per-visit identifier or checkout reference survives.
        for (const key of ["attempt_id", "ref", "order_id", "checkout_id", "session_id"]) delete props[key];
      }
      if (env.DB) {
        try {
          const id = "evt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
          await env.DB
            .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
            .bind(id, name, path, JSON.stringify(props), new Date().toISOString(), sid)
            .run();
          return json(env, { ok: true, received: true });
        } catch {
          return json(env, { ok: true, received: true, note: "event_not_persisted" });
        }
      }
      return json(env, { ok: true, received: true, note: "storage_not_configured" });
    }

    // --- contact --------------------------------------------------------------
    if (pathname === "/api/_site/contact" && method === "POST") {
      if (!env.DB) return storageUnavailable(env);
      let body;
      try {
        body = await request.json();
      } catch {
        return json(env, { error: "validation_failed", detail: "The request body must be JSON." }, 400);
      }
      const email = String(body?.email ?? "").trim();
      const message = String(body?.message ?? "").trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
      if (!emailOk || !message || message.length > 5000) {
        return json(env, { error: "validation_failed", detail: "Give a valid email address and a message of at most 5000 characters." }, 400);
      }
      const ipHash = await sha256Hex(`${request.headers.get("cf-connecting-ip") ?? ""}|${env.SHIPSITE_PROJECT_ID ?? ""}`);
      const recent = await env.DB
        .prepare("SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE ip_hash = ?1 AND created_at > ?2")
        .bind(ipHash, new Date(Date.now() - 3600_000).toISOString())
        .first();
      if ((recent?.n ?? 0) >= 5) {
        return json(env, { error: "rate_limited", detail: "Too many messages from this address recently; try again later." }, 429);
      }
      await env.DB
        .prepare("INSERT INTO shipsite_contact_messages (email, message, page, status, ip_hash, created_at) VALUES (?1, ?2, ?3, 'new', ?4, ?5)")
        .bind(email, message, String(body?.page ?? "").slice(0, 200) || null, ipHash, new Date().toISOString())
        .run();
      return json(env, { ok: true, received: true });
    }

    // --- cloud generation (the paid lane) --------------------------------------
    if (pathname === "/api/generate/cloud" && method === "POST") {
      const session = await resolveSession(request, env);
      if (!session) return json(env, { error: "sign_in_required", detail: "Sign in to use cloud generation." }, 401);
      if (!env.DB) return storageUnavailable(env);
      if (!env.LLM_API_KEY) {
        return json(
          env,
          {
            error: "api_key_missing",
            detail: "The site's cloud model key is not added yet. The free on-device generator still works right in your browser.",
          },
          503,
        );
      }
      const plan = plansCatalog().find((entry) => entry.id === session.planId) ?? plansCatalog()[0];
      if (plan.id === "free") return overLimit(env, "Cloud generation is part of Pro or a 10-letter pack.");
      if (plan.id === "pack10" && (session.entitlement?.pack_letters_remaining ?? 0) <= 0) {
        return overLimit(env, "Your 10-letter pack is used up.");
      }
      const window = billingWindow(session.entitlement?.period_start ?? null, Date.now());
      if (plan.period) {
        const used = await env.DB
          .prepare("SELECT used FROM shipsite_usage_counters WHERE user_id = ?1 AND plan_id = ?2 AND period_start = ?3")
          .bind(session.userId, plan.id, window.start)
          .first();
        if ((used?.used ?? 0) >= (plan.cloudLettersPerPeriod ?? 0)) {
          return overLimit(env, `Your ${plan.cloudLettersPerPeriod} letters this billing month are used up. The free on-device path keeps working.`);
        }
      }
      const recentMinute = await env.DB
        .prepare("SELECT COUNT(*) AS n FROM shipsite_cloud_letters WHERE user_id = ?1 AND created_at > ?2")
        .bind(session.userId, new Date(Date.now() - 60_000).toISOString())
        .first();
      if ((recentMinute?.n ?? 0) >= 5) {
        return json(env, { error: "rate_limited", detail: "A short pause between letters keeps the cloud lane healthy; try again in a minute." }, 429);
      }
      let body;
      try {
        body = await request.json();
      } catch {
        return json(env, { error: "validation_failed", detail: "The request body must be JSON." }, 400);
      }
      // Stable across client retries: the caller may resend its own id.
      const jobId =
        typeof body?.jobId === "string" && body.jobId.trim() ? body.jobId.trim().slice(0, 80) : crypto.randomUUID();
      const resume = String(body?.resume ?? "").trim();
      const job = String(body?.job ?? "").trim();
      if (!resume || !job) {
        return json(env, { error: "validation_failed", detail: "Give both resume points and the job description." }, 400);
      }
      if (resume.length > 20000 || job.length > 20000) {
        return json(env, { error: "too_large", detail: "Keep each field under 20000 characters." }, 400);
      }
      const base = env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai";
      const model = env.LLM_MODEL || "gemini-helium";
      const modelResponse = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.LLM_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.5,
          messages: [
            {
              role: "system",
              content:
                'You write short, specific cover letters in plain professional English (180-220 words). Use only the facts in the resume; never invent employers, dates or numbers. Answer with JSON: {"letter": "...", "fact_map": [{"sentence": "...", "source": "..."}]} where every fact_map entry maps one letter sentence to the resume line it came from.',
            },
            { role: "user", content: `Resume points:\n${resume}\n\nJob description:\n${job}` },
          ],
        }),
      });
      if (!modelResponse.ok) {
        await settleTrialTask(env, ctx, request, jobId, "error");
        return json(env, { error: "cloud_model_failed", detail: `The cloud model answered ${modelResponse.status}.` }, 502);
      }
      const payload = await modelResponse.json().catch(() => null);
      const content = String(payload?.choices?.[0]?.message?.content ?? "");
      let letter = "";
      let factMap = [];
      try {
        const parsed = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
        letter = String(parsed.letter ?? "").trim();
        factMap = Array.isArray(parsed.fact_map)
          ? parsed.fact_map.filter((entry) => entry && typeof entry.sentence === "string" && typeof entry.source === "string")
          : [];
      } catch {
        letter = content.trim();
      }
      if (!letter) {
        await settleTrialTask(env, ctx, request, jobId, "error");
        return json(env, { error: "cloud_model_failed", detail: "The cloud model returned no letter." }, 502);
      }
      if (!factMap.length) factMap = fallbackFactMap(resume, letter);
      const createdAt = new Date().toISOString();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO shipsite_cloud_letters (id, user_id, job_id, letter, model, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)").bind(
          crypto.randomUUID(),
          session.userId,
          jobId,
          letter.slice(0, 20000),
          model,
          createdAt,
        ),
        plan.period
          ? env.DB.prepare(
              "INSERT INTO shipsite_usage_counters (user_id, plan_id, period_start, period_end, used) VALUES (?1, ?2, ?3, ?4, 1) " +
                "ON CONFLICT(user_id, plan_id, period_start) DO UPDATE SET used = used + 1",
            ).bind(session.userId, plan.id, window.start, window.end)
          : env.DB.prepare("UPDATE shipsite_entitlements SET pack_letters_remaining = MAX(pack_letters_remaining - 1, 0), updated_at = ?2 WHERE user_id = ?1").bind(
              session.userId,
              createdAt,
            ),
      ]);
      await settleTrialTask(env, ctx, request, jobId, "ok");
      return json(env, { letter, fact_map: factMap, model, jobId });
    }

    // Unknown API paths get a clean JSON 404 instead of falling through to a page.
    return json(env, { error: "not_found" }, 404);
  } catch (error) {
    try {
      console.warn("site_api_failed", pathname, String(error && error.message).slice(0, 160));
    } catch {}
    return json(env, { error: "internal_error" }, 500);
  }
}
